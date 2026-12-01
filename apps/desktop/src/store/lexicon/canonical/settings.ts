import type { DeskTermId } from '../terms';

export const CANONICAL_SETTINGS = {
  // M2 S1 — the Progress-style setting.
  progressStyleLabel: 'Progress style',
  progressStyleBar: 'Bar',
  progressStyleRhizome: 'Rhizome',
  // GLITCH v2 (the flourish spec §1.5): Docs › Session's rows for Flux, and their one-line hints
  sessionMeterStyle: 'Meter style',
  sessionGlitchHint: 'Glitch: the CHECKPOINT meter, and glitches while you are still.',
  sessionBarHint: 'Bar: a plain meter. No glitches.',
  sessionFlickerHint: 'The glitches while you are still: words and the screen.',
  // GLITCH v3 (flourish-v3 brief §2): the switch under Flicker
  sessionTears: 'Screen tears',
  sessionTearsHint: 'Bands that tear across the screen while you are still.',
  progressDrawer: 'Drawer',   // the Progress row's label for the stored 'project' metric (no theme overrides it yet) [ModeStage §22]

  // the Recede-depth explanation lives here, behind the shared "?"; the Settings panel carries no standing text [deskLexicon §57]
  timerLabel: 'Timer',

  // one plain sentence per themed word, Arbor's forms; Flux's are in OVERRIDES [deskLexicon §58]
  helpGrafts: 'Grafts join pages, cards and boards.',
  helpTemplates: 'Ready-made page layouts.',
  helpFreeWrite: 'Write forward only. No going back to edit.',
  helpPublish: 'Share a page as a link or a file.',
  helpOutline: 'Numbered levels. Tab indents.',
  helpTitlePage: 'A standard manuscript title page.',
  // Arbor's picker never renames these rows, so no "?" shows; only renamed rows carry an explainer [deskLexicon §59]
  helpTemplateBlank: 'A blank page. Nothing written yet.',
  helpTemplateScreenplay: 'Sluglines, dialogue, action — the screenplay format.',
  helpTemplateBibliography: 'A sources and citations page.',

  // E1 S2 — Publish's copy path.
  // ITEM word-diet.
  publishCopyWordsConfirm: 'Copied',
  publishCopyFormattedConfirm: 'Copied — with formatting intact.',
  publishCopyFailed: 'Copy failed. Try again, or use Download.',

  // E1 S3 — Download.
  publishDownloadTitle: 'Download',
  publishDownloadPageMd: 'Current Pages (.md)',
  publishDownloadPageTxt: 'Current Pages (.txt)',
  publishDownloadBinder: 'This Binder',
  publishDownloadEverything: 'Everything',
  publishDownloadConfirm: 'Downloading — check your downloads.',
  publishDownloadFailed: 'Download failed. Nothing lost; try again.',
  // SCRIPT #16: the screenplay's PDF
  publishPdfPage: 'PDF, This Page',
  publishPdfScript: 'PDF, Whole Script',
  publishPdfMissing: 'No PDF made. The font can’t print: {letters}',
  publishPdfNoTitle: 'Downloading without the Title Page: its layout was changed by hand.',
  // batch 3 item 12: the screenplay's other formats
  publishFountain: 'Fountain',
  publishFdx: 'Final Draft (.fdx)',
  publishComingSoon: 'More publishing options coming soon.',

  // ITEM 224 — the invite-code field.
  authInviteCodePlaceholder: 'invite code',
  authSignupByInvitation: 'By invitation, for now.',
  // THE SIGN-IN POP-OUT: the words Arrival.tsx carried inline, moved unchanged, plus the 18+ tick's two lines (Fable, Nov 18).
  authWelcomeBack: 'Welcome back.',
  authSignIn: 'Sign in',
  authSigningIn: 'one moment…',
  authNewHere: 'New here? Create an account',
  authBack: '← back',
  authPanelTag: 'Input',
  authDoorWrite: 'Write',
  authDoorCreate: 'Create Account',   // under Arbor's Sign in door (arbor-lettering-brief §2)
  authEmailPlaceholder: 'you@example.com',
  authPasswordPlaceholder: 'password',
  authSignInFailed: 'Could not sign in',
  authCreateHeading: 'Save your writing to an account.',
  authCreateSub: "Add an email and your writing follows you to any device — anything you've already written here comes with it.",
  authNamePlaceholder: 'what should we call you?',
  authNewPasswordPlaceholder: 'choose a password',
  authCreateSubmit: 'Create my account',
  authCreateFailed: 'Could not create your account',
  authAdultConfirm: "I'm 18 or older.",
  authAdultRequired: 'Wrizo accounts are for writers 18 and older, for now.',

  // ITEM splash-hold, ROUND 3 — Arbor's own voice, a tree/garden register
  // matching the rest of this theme's own vocabulary (Graft, Rhizome).
  splashLoading1: 'Gathering your pages…',
  splashLoading2: 'Turning the soil…',
  splashLoading3: 'Watering the roots…',
  splashLoading4: 'Opening the notebook…',
  splashWiringIn: 'Wiring in',
  splashTagline: '// For humans who write',
  splashDoorCompose: 'Compose',
  splashDoorResume: 'Resume',
} satisfies Partial<Record<DeskTermId, string>>;
