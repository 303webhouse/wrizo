import express, { Router } from 'express';
import { createHash, createHmac, createPrivateKey, createPublicKey, sign, verify } from 'crypto';
import type { KeyObject } from 'crypto';

// TRUST: THE SIGNER, how Read comes to trust who she is (identity draft 1, signed by Nick Nov 4, and its appendix; the ten-line plan of Dec 30, read by Fable, 7:34 pm).
// THIS SLICE: the published key and her id in Read. The sign-in, the deletion event and the calls come after, in that order. The sign-in is OFF (SIGNER_ON). The public key and the discovery page are served once all the settings exist, and without them there is no address at all.
//   SIGNER_ISSUER      this app's own address, https, nothing after the host. Read pins it, so it never changes. Not a secret.
//   SIGNER_KEY         the private signing key, one line of JSON (a P-256 key). Never logged, never sent: only its public half is published.
//   SIGNER_KEY_NEXT    optional: the key to come. Its public half is published an hour or more before it signs; then its value moves to SIGNER_KEY.
//   SIGNER_ID_SECRET   32 bytes or more, base64url. Her id in Read is worked out from it each time and stored nowhere.
//                      IT CAN NEVER CHANGE: every writer would become somebody new in Read. Nick keeps a copy in his password manager.
// Held by scripts/harness/signer-unit.mjs (apps/desktop).
export const SIGNER_ON = false;

export interface PublicKey { kty: 'EC'; crv: 'P-256'; x: string; y: string; kid: string; use: 'sig'; alg: 'ES256' }
export interface Signer { issuer: string; key: KeyObject; kid: string; published: PublicKey[]; idSecret: Buffer }
export interface SignerSettings { issuer?: string; key?: string; next?: string; idSecret?: string }

/** A P-256 private key from its one line of JSON, with its public half named by its own thumbprint (RFC 7638); null for anything else. It must sign and be verified by that public half. */
function readKey(text: string | undefined): { key: KeyObject; publicKey: PublicKey } | null {
  try {
    const given = JSON.parse((text ?? '').trim()) as Record<string, unknown>;
    if (given.kty !== 'EC' || given.crv !== 'P-256' || typeof given.d !== 'string') return null;
    const key = createPrivateKey({ key: given as never, format: 'jwk' });
    const half = createPublicKey(key).export({ format: 'jwk' }) as { x: string; y: string };
    const kid = createHash('sha256').update(JSON.stringify({ crv: 'P-256', kty: 'EC', x: half.x, y: half.y })).digest('base64url');
    const publicKey: PublicKey = { kty: 'EC', crv: 'P-256', x: half.x, y: half.y, kid, use: 'sig', alg: 'ES256' };
    const probe = Buffer.from('wrizo-signer');
    const signed = sign('sha256', probe, { key, dsaEncoding: 'ieee-p1363' });
    if (!verify('sha256', probe, { key: createPublicKey({ key: publicKey as never, format: 'jwk' }), dsaEncoding: 'ieee-p1363' }, signed)) return null;
    return { key, publicKey };
  } catch {
    // the reason is not logged: an error from the key reader can quote what it was given
    return null;
  }
}

/** The signer from its settings, or null if one is missing or cannot be used. The log gets the setting's NAME only. */
export function readSigner(settings: SignerSettings): Signer | null {
  const off = (name: string): null => { console.error(`signer: off, ${name} is missing or not usable`); return null; };
  const issuer = (settings.issuer ?? '').trim();
  if (!/^https:\/\/[a-z0-9.-]+(:\d+)?$/.test(issuer)) return off('SIGNER_ISSUER');
  const current = readKey(settings.key);
  if (!current) return off('SIGNER_KEY');
  const secretText = (settings.idSecret ?? '').trim();
  const idSecret = /^[A-Za-z0-9_-]+$/.test(secretText) ? Buffer.from(secretText, 'base64url') : Buffer.alloc(0);
  if (idSecret.length < 32) return off('SIGNER_ID_SECRET');
  const published = [current.publicKey];
  if ((settings.next ?? '').trim()) {
    const next = readKey(settings.next);
    if (next) published.push(next.publicKey);
    else console.error('signer: SIGNER_KEY_NEXT is not usable and is left out');
  }
  return { issuer, key: current.key, kid: current.publicKey.kid, published, idSecret };
}

/** What the server calls at boot: nothing while the switch is off, and nothing said where no signer setting is there at all. */
export function signerFromEnv(on: boolean = SIGNER_ON): Signer | null {
  if (!on) return null;
  const settings = { issuer: process.env.SIGNER_ISSUER, key: process.env.SIGNER_KEY, next: process.env.SIGNER_KEY_NEXT, idSecret: process.env.SIGNER_ID_SECRET };
  if (!settings.issuer && !settings.key && !settings.idSecret) return null;
  return readSigner(settings);
}

/** A signed token (ES256, the signature as its raw 64 bytes), with the key's id in its header. Signed on the server only; `typ` says what kind of token it is. */
export function signJwt(signer: Signer, typ: string, claims: Record<string, unknown>): string {
  const part = (v: unknown): string => Buffer.from(JSON.stringify(v)).toString('base64url');
  const body = `${part({ alg: 'ES256', typ, kid: signer.kid })}.${part(claims)}`;
  return `${body}.${signText(signer, body)}`;
}

/** The signature alone (ES256, raw 64 bytes, base64url), as a token's last part and as the deletion event's `v1`. */
export function signText(signer: Signer, text: string): string {
  return sign('sha256', Buffer.from(text), { key: signer.key, dsaEncoding: 'ieee-p1363' }).toString('base64url');
}

/** Her id in one client of Read: the same each time, unlike any other client's or writer's, and never her account's id. Nothing is stored. */
export function pairwiseSub(signer: Signer, clientId: string, userId: string): string {
  if (!clientId || !userId) throw new Error('a client and a writer are needed');
  return createHmac('sha256', signer.idSecret).update(`${clientId}\n${userId}`).digest('base64url');
}

/** The two public addresses Read reads. No cookie, no session. Read may ask for her email address (Nick's answer, Jan 1, 2027, 12:34 pm: "A"; the notice's sentence, his yes at 12:35). */
export function signerPublicRouter(signer: Signer | null): Router {
  const router = express.Router();
  if (!signer) return router;
  const found = {
    issuer: signer.issuer,
    authorization_endpoint: `${signer.issuer}/oauth/authorize`,
    token_endpoint: `${signer.issuer}/oauth/token`,
    userinfo_endpoint: `${signer.issuer}/oauth/userinfo`,
    jwks_uri: `${signer.issuer}/.well-known/jwks.json`,
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code'],
    subject_types_supported: ['pairwise'],
    id_token_signing_alg_values_supported: ['ES256'],
    code_challenge_methods_supported: ['S256'],
    token_endpoint_auth_methods_supported: ['client_secret_basic'],
    scopes_supported: ['openid', 'email', 'wrizo.theme'],
    claims_supported: ['sub', 'adult', 'email', 'email_verified', 'theme'],
  };
  // a minute at most: a new key must be seen within the hour it is published ahead (the appendix)
  const fresh = (res: express.Response): void => { res.setHeader('Cache-Control', 'public, max-age=60'); };
  router.get('/.well-known/openid-configuration', (_req, res) => { fresh(res); res.json(found); });
  router.get('/.well-known/jwks.json', (_req, res) => { fresh(res); res.json({ keys: signer.published }); });
  return router;
}
