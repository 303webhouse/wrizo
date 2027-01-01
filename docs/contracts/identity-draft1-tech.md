# Identity draft 1 · technical appendix (Fable, Nov 4, 2026)

**For:** Read's P2 build. **Status:** an appendix to the SIGNED identity draft 1. It fixes implementation details only, changes nothing the signed text says, and may be extended without a new version.

| Item | Value |
|---|---|
| Issuer (production) | `https://writer-studio-app-production.up.railway.app` |
| Issuer (staging) | Write's staging address, named when the staging environment exists (it's built with the identity slice) |
| Discovery document | `<issuer>/.well-known/openid-configuration` |
| Public keys (JWKS) | the `jwks_uri` named in the discovery document (`<issuer>/.well-known/jwks.json`) |
| Flow | authorization code + PKCE (S256); `response_type=code` |
| ID-token signing algorithm | **ES256** (P-256), one algorithm only. The account-deleted event uses the same keys and algorithm, with `kid` in its header. |
| Scopes Read asks for | `openid email wrizo.theme` (`openid` → `sub` + `adult`; `email` → `email` + `email_verified`; `wrizo.theme` → `theme`) |
| The `theme` claim | **ONE nested object:** `"theme": { "id": "plateau", "room": "clock", "page": "light", "cast": null, "switches": { "plateau": { "leafFlutter": false } } }`. `cast` is null outside Machina; `switches` lists only the switches turned OFF. |
| Other claims | `sub` (pairwise for Read), `adult` (always `true`), `email`, `email_verified` (`false` until Write verifies addresses), plus the standard `iss`, `aud`, `exp`, `iat`, `nonce` |
| Token lifetimes | ID token ≤ 1 h; access token ≤ 1 h; no refresh tokens (see below) |
| `userinfo` | `<issuer>/oauth/userinfo`; it returns the same claims (Read refreshes the theme there) |
| The deletion event's `v1` | base64url (no padding) of the raw 64-byte `r‖s` ES256 signature, as in a JWS. Not DER. |
| Read's client | **Confidential**: a client secret plus PKCE. Token-endpoint auth = **`client_secret_basic`**. Write mints Read's client id + secret **per environment** (staging, production) and gives them to Nick, who types them into Read's Railway variables himself. They're never pasted into a chat, doc, repo or log. |
| Refresh tokens | **None** (no `offline_access`). Read keeps its own session after sign-in. It refreshes the theme at each sign-in and, at most once a day when Read opens, by a silent re-authorisation (`prompt=none`). A `login_required` answer just keeps the last theme. Fewer long-lived tokens means less to steal. |
| Key rotation | Write publishes a new signing key in the JWKS **at least 1 hour before** signing with it. Read re-fetches the discovery document and the JWKS at most once a minute, and **trusts a removed key for at most 10 minutes** (not an hour), so an emergency removal takes effect within 10 minutes. |
| Write → Read server calls (export §8b: destinations + import) | Write's server sends a **short-lived bearer token it signs** (ES256, the same keys, `kid` in the header): `iss` = Write; `aud` = Read's client id; `sub` = the writer's pairwise `sub` for Read; `scope` = `read.publish`; **`exp` ≤ 5 minutes**; a unique **`jti`, which Read rejects if it has seen it before inside the token's lifetime** (no replay). Write mints one only while the writer is signed in and has pressed Publish. It's server to server: no cookies, no CORS. Read verifies it like an ID token. |
| Publish token details (Read's rules: `wrizo-read/docs/contracts/publish-token-v0.md`) | **ONE token per call** (a fresh one for GET destinations, another for POST import); each `jti` is spent on first use, even when the answer is a refusal. `iat` is required; `exp − iat` ≤ 300 s; `nbf`, if set, ≤ 60 s ahead; `jti` and `sub` ≤ 255 characters. **The header `typ` = `wrizo-publish+jwt`.** `read.publish` never appears in any other token signed with these keys. Only `Authorization: Bearer <token>` is sent (no cookie, and no gate password on staging). |
| Read's answers to a publish call, and what Write does | `409 read_arrival_needed`: she hasn't opened Read yet to choose her pen name (this also covers a deleted-then-new account). Write shows a plain line plus a button that opens Read's arrival in a new tab, then lets her try again. `404 no_account`: same as 409. `403 suspended`: a plain line with no retry. `401 publish_token_refused`: Write silently mints ONE fresh token and retries once, then shows the plain error. `503 publish_unavailable`: "Read can't be reached right now", with no automatic retry. The exact words come from the Wrizors. |
| JWKS caching | Write serves the JWKS with `Cache-Control: max-age=60` or less. Read refreshes it every 5 minutes and never uses a set more than 10 minutes past its fetch; if the address is unreachable for longer, Read fails closed. |

## Added Dec 30, 2026 (Fable, 9:58 pm and 10:56 pm): two moments of deletion, and the doors

**Three account events, one address** (`POST /api/v1/events/account-deleted`), signed and retried as §3b says. Each body has four fields: `type`, `id`, `sub` and a time. No email, no name.

| `type` | The time | When Write sends it | What Read does |
|---|---|---|---|
| `account.closing` | `closingAt` | within a minute of her pressing Delete my account | may answer 200 and do nothing yet. Before the first person from outside joins, Read hides her name, pages and comments from circles from here on. |
| `account.reopened` | `reopenedAt` | she was brought back inside her 14 days | undoes what `closing` did. An unknown `sub` is still 200. |
| `account.deleted` | `deletedAt` | when her account is removed for good, 14 days after she asks | deletes, under its own retention rules (as signed). Never before this. |

**Order.** Write holds one row for each client and `sub`, the newest word, so an older word is not sent after a newer one. A retry keeps its `id`; a new word has a new one. `closing` and `reopened` can each arrive without the other.

**The doors: Wrizo's server calls Read for a signed-in writer.** One fixed list (`apps/server/src/readDoors.ts`), each call with its own token of the publish kind (`typ: wrizo-publish+jwt`), 60 seconds, one use, with these claims beside `iss aud sub iat exp jti`:
- `scope`: one of `read.publish` (destinations, import), `read.circle` (arrive, circles, reading others), `read.writer` (the notes feed, reports);
- `htm` and `htp`: the one method and the one path (no query) the token is for. Read refuses it anywhere else;
- `adult`: `true`, as at sign-in, so an arrival by token can make her account.
- `email` and `email_verified` (`false`): in one call only, `POST /me/display-name` (arrival step 1, where Read makes her account; the first step of joining or starting a circle). Nick, Jan 1, 2027: for notices about the account only, shown to no one, deleted with the account. In no other call. Wrizo makes no call at all for a writer who only looks at the Workshop.

To Read goes the token, her content and her time zone (`Read-Time-Zone`). Nothing of her browser or her address: every writer arrives from Wrizo's one address, so a limit Read counts by address counts them all together.
