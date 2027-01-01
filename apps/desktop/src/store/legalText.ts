import { LEGAL_FACTS as F, dayInWords } from './legalFacts';
import { NOTES_DOOR_ON } from '../reorg/backMenu/notesDoor';
import { FILE_IT_ON } from './fileItDoor';
import { QUESTIONS_ON } from './questionsDoor';

// TRUST T4: THE PRIVACY NOTICE AND THE TERMS, in plain words (Fable, Dec 1, 9:31 pm: "write them in plain words, saying only what the app really does"; they are not read by a lawyer before the Alpha of twelve invited writers, and one reads them
// before any public launch or any school, D13). Every statement here is a fact checked against the code, EXCEPT the lines marked PROMISE, which are Wrizo's word, not the program's: they need Nick's yes. The numbers come from legalFacts.ts and are
// tied to the server; the buttons the text names are the exact words on the Settings buttons; no address, web address or key is ever written here (the contact address is a Railway setting, shown only by LegalPage from GET /auth/contact).
// scripts/harness/legal-pages-unit.mjs holds all of it, including plain-words limits on sentence length and a list of legal words that may not appear.
export interface LegalSection { heading: string; body: string[] }
export interface LegalDoc { title: string; updated: string; intro: string[]; sections: LegalSection[] }

const UPDATED = 'Last changed: December 2, 2026';
// TRUST Q5 changed the notice and not the Terms, so each carries its own date
const PRIVACY_UPDATED = `Last changed: ${dayInWords(F.privacyChangedOn)}, ${F.privacyChangedOn.slice(0, 4)}`;   // to move it, move privacyChangedOn in legalFacts.ts

// TRUST (Fable, Dec 4, 4:36 am): this line points at the address at the foot, so it is shown only when there is one (shownLines; legal-pages-unit L17)
const ASK_US = 'Ask us. For anything else, write to us at the address below.';

/** the lines of a section she is shown: with no contact address, none that points at it */
export function shownLines(body: string[], contact: string | null): string[] {
  return contact === null ? body.filter((p) => p !== ASK_US) : body;
}

export const PRIVACY: LegalDoc = {
  title: 'Privacy notice',
  updated: PRIVACY_UPDATED,
  intro: [
    'Wrizo is a place to write. This notice says, in plain words, what we keep about you, who else gets to see any of it, and what you can do about it.',
    'Wrizo is in an early test, called the Alpha, with a small group of invited writers. This notice will change as Wrizo does. When it changes, the date above changes too.',
  ],
  sections: [
    {
      heading: 'What we keep',
      body: [
        'Your account: your email address, your name if you gave one, and your password. We never keep your password itself. We keep a scrambled form of it that cannot be turned back into the password.',
        // WHAT A STROKE KEEPS (types/board.ts): legal-pages-unit L9 fails when it keeps something new, so these two lines are read again then
        // PARKED (TRUST's line, Dec 22, 12:35 pm, rides with Marks tip 1 on Fable's word of Dec 23), the old line verbatim:
        //   'Your writing, and what goes with it: your drafts, boards and plans, your drawings and handwriting, the pictures you add, and your settings. This is what makes it your account.',
        // SUCCESSOR (her highlights and the words she puts on them are on the Page's own row, in no export of a Page, in Download Everything whole):
        // PARKED (Fable, Jan 1; Nick's yes to the four lines, 11:43 am: recordings are named), the old line verbatim:
        //   'Your writing, and what goes with it: your drafts, boards and plans, your highlights and the words you put on them, your drawings and handwriting, the pictures you add, and your settings. This is what makes it your account.',
        // SUCCESSOR:
        'Your writing, and what goes with it: your drafts, boards and plans, your highlights and the words you put on them, your drawings and handwriting, the pictures you add and the recordings you make, and your settings. This is what makes it your account.',
        // TRACK CHANGES (Nick's yes, Dec 24, 1:54 pm): the copy it keeps (store/track.ts), gone when it is turned off
        "While Track Changes is on for a page, we also keep that page's words as they stood before.",
        // PARKED (Fable, Dec 24, L118; Nick's yes of 5:12 pm: which lines she grouped), the old line verbatim:
        //   "For drawings and handwriting we keep each line's path and look, the words you letter on them, and how hard you pressed where your pen or device reports it.",
        // SUCCESSOR:
        "For drawings and handwriting we keep each line's path and look, which lines you grouped, the words you letter on them, and how hard you pressed where your pen or device reports it.",
        // THE FILE STORE (stored_files; store/filesCore.ts): legal-pages-unit L13 fails when a file keeps something new or a picture is sent without being redrawn
        'A picture or file you add is kept in your account, with its name, its kind, its size and when you added it. A JPEG, PNG or WebP picture is redrawn on your device before it is sent. This leaves out what your camera noted in it, such as where it was taken. A photo you add on a phone is redrawn too, whatever kind it is. Any other file is kept just as it is, with whatever is inside it. A file that nothing of yours points to any more is removed after about a week.',
        `A short record of your writing sessions: when you wrote, for how long, how many words, and how soon you started typing. It is part of your account, like the rest.`,
        // users.words_written and users.themes_opened (migrate.ts; sync.ts keeps them): legal-pages-unit L10
        'A running total of the words you have written, and which themes you have opened.',
        // THE MOMENT FEEDBACK WAS LAST OPEN (users.prefs feedbackSeen: that moment for each page and nothing else; Nick's yes to keeping it, Dec 30, 10:51 am, and to these words, Jan 1, 11:43 am)
        'When you last had Feedback open on each page, so we can show you an answer you have not seen.',
        // TRUST, SENTENCE 13 (Nick asked for both, Dec 15, 2:03 and 2:10 pm; his yes to these words, Jan 1, 11:43 am): users.last_signed_in_on (signedInDay.ts) and the owner's one look-up (accountLookup.ts, dashWall.ts support_desk.look_up)
        'We keep the day you last signed in. If you write to us for help, the owner can look up your account by your email address. They see five things: the day it was made, the day you last signed in, and whether it is open or deleted. They also see whether you share the Alpha record and whether you are left out of the totals. They see nothing you wrote, and we record each time they look.',
        // HER GOALS AND HER PROFILE (Nick's yes to keeping them, Dec 30, 5:30 pm, and to these words, Dec 31, 12:31 pm; profile/goals.ts, look.ts): profile-record-unit-dec30 N1 fails when either keeps something new
        'Your goals and your profile page. For a goal: the words or days you set, when you set it, its date, its Project, and the day you reached it. For the page: the line about you, your two letters, its color, picture and order, the Pages you put on it, and what you let others see.',
        // TRUST, THE COUNTING GOES ON (Dec 30): sentence 5 of Part B (Nick's yes, Dec 12, 11:29 pm), then sentences 1 and 2 of Dec 13 (his yes, Dec 15, 2:29 pm), word for word. dash-live-unit.mjs holds them to the switches
        'We count totals from what your account already holds, such as how many writers wrote this week: never your words, and never a number about fewer than five writers.',
        "Each day we keep two totals for the whole app, with no account on either: how many times the AI was asked, and how many of those a daily limit stopped. Once a day we also keep how much space writers' files take up together. They are numbers only: never what anyone asked, what it answered or what was written.",
        'Before you have an account, each time a visitor reaches a first step, such as writing a hundred words or picking a theme, we add one to a daily total. We keep nothing about the visitor: no account, no cookie, and no address with the count. (Like any website, our host can see the network address a request comes from.)',
        'Notes the Tutor keeps for you, but only when you say yes.',
        // TRUST S7d (Nick's yes, Dec 15, 2:03 pm: sentence 7): support_copies, legal-pages-unit L12 and L19
        'If you send us a Page or Board because something is wrong, we keep that one copy to look into it and delete it after 30 days at most. Copies of our database can hold it a while longer.',
      ],
    },
    {
      heading: 'What stays on your device',
      body: [
        // ASKS, not does: not every browser obeys the header (legal-pages-unit L11 holds the line to the server's two sign-outs)
        'Wrizo keeps a copy of your writing on the device you use, so you can write without a connection. When you sign out, Wrizo removes that copy from the device. It also asks your browser to forget its kept copies.',
        // TRUST piece D (Nick's yes, Dec 6; Fable, 2:52 am: "as you wrote it at 12:10 am"): legal-pages-unit L18 holds these two sentences to the code that keeps them
        'Words you write before you sign in stay on the device, in no account, until you choose to add them to one. If someone else signs in here, anything you had not yet sent waits on the device for you; it is never added to their account.',
        'A picture or file that cannot be sent yet waits there too, and goes when it can.',
        // PARKED (Dec 30; Part B's sentence 6, Nick's yes of Dec 12), the old line verbatim:
        //   `Wrizo sets one cookie, to keep you signed in. You stay signed in until you sign out, or until you have been away for ${F.cookieDays} days. We use no advertising or tracking cookies, no analytics except the Alpha record described below, and no tools from other companies on our screens.`,
        `Wrizo sets one cookie, to keep you signed in. You stay signed in until you sign out, or until you have been away for ${F.cookieDays} days. We use no advertising or tracking cookies, no analytics except those totals and the Alpha record described below, and no tools from other companies on our screens.`,
      ],
    },
    {
      // TRUST Q5: the Alpha record. scripts/harness/alpha-record-unit.mjs (B10) holds these words to the code and the table.
      heading: 'The Alpha record',
      body: [
        'If you are one of the invited writers, Wrizo asks you once whether it may note which doors you open. Nothing is noted unless you say yes.',
        'A door is one of the buttons for making something new, or one of the places on the side rail. Each time you open one, we keep which door it was and the day. We never keep your words, a title, the name of anything you make, or anything about your device in this record.',
        'You can turn it on or off in Settings, with "Share which doors I open". Turning it off deletes what we have, at once. When the Alpha ends, all of it is deleted. It is part of "Download Everything", and it is removed when your account is removed.',
      ],
    },
    {
      heading: 'Who else gets to see it',
      body: [
        'Our hosting. Wrizo runs on Railway, and your account is kept in a database there.',
        'Email. When you ask to reset your password, we give your email address to Resend, the company that sends the email. Nothing else goes to them.',
        // EVERY DOOR TO THE AI, and exactly what each sends (Fable, Dec 2, 4:39 pm). scripts/harness/tutor-notice-unit.mjs reads the code and fails when it sends or keeps something not named here.
        `The Tutor. When you send the Tutor a message, it goes to DeepSeek, a company in China, which writes the reply. With it go the conversation so far and the writing on that page that the Tutor has not read yet. The first time, that is the whole page, up to about ${F.tutorFirstReadChars.toLocaleString('en-US')} characters. Your saved story facts for that Project and any notes you let the Tutor keep go too. If you point at a passage, that goes as well.`,
        "The Guide's walk. When you ask for help with a step, DeepSeek gets your note for that step and what you type there. It also gets the name of the structure and of the step, the kind of work, the step's question and explanation, and the names of the steps around it.",
        'Writing prompts. When you ask the Tutor for one, DeepSeek gets the last three prompts it gave you, so it does not repeat itself. None of your writing goes with that.',
        // STUDIO (Nick's yes, Dec 15, 2:03 pm: sentence 12; legal-pages-unit L20). It stands before the line below so "If you use none of these" covers it. It goes live only in the change that turns Studio on.
        // PARKED, THE ANTHROPIC WORDS, verbatim, for the day the maker changes:
        //   "Studio. When you press Find Places or What's Missing? on a Board, the Pages you tick go to Anthropic, which reads them and answers with AI. What's Missing? sends the Cards on that Board too. This happens only at that press, only after you have agreed, and never with No AI on. Nothing is kept from it but the Cards you add."
        // FILE IT (Nick's yes, Dec 24, 1:54 pm, his words): it takes the Studio paragraph's place when its door opens (store/fileItDoor.ts). The paragraph of today stands until then.
        FILE_IT_ON
          ? "Studio. When you press File It or What's Missing? on a Board, the Pages you tick go to DeepSeek, a company in China, which reads them and answers with AI. File It picks out the places, people and dates your words name. What's Missing? sends the Notes on that Board too. This happens only at that press, only after you have agreed, and never with No AI on. Nothing is kept from it but the Notes you add."
          : "Studio. When you press Find Places or What's Missing? on a Board, the Pages you tick go to DeepSeek, a company in China, which reads them and answers with AI. What's Missing? sends the Notes on that Board too. This happens only at that press, only after you have agreed, and never with No AI on. Nothing is kept from it but the Notes you add.",
        // THE THREE THAT ONLY ASK (Nick's yes, Dec 24, 1:54 pm, his words letter for letter): shown only while their door is open (store/questionsDoor.ts)
        ...(QUESTIONS_ON ? ["When you press Who's Missing?, What Will a Reader Ask? or Interview, the Notes you are asking about go to DeepSeek, a company in China, with their words and their fields, and it sends back questions. Who's Missing? also sends the Pages you tick. Interview also sends the answers you have typed in that sitting. This happens only at your press, only after you have agreed, and never with No AI on. Nothing is kept from it."] : []),
        // THE CONTINUITY CHECK (Nick's "Yes to both", Dec 23, 7:24 pm; the brief's words, part 2). It goes live only in the change that opens the door (server continuity.ts CONTINUITY_ON).
        'The Continuity Check. When you press Continuity Check, the Page you are on and up to 200 Notes from its Project go to DeepSeek, a company in China, which reads them and answers with AI. The Notes go with their words and their fields. This happens only at that press, only after you have agreed, and never with No AI on. Nothing is kept from it but the pairs you clear with Both Right, which stay with your Project so they do not come back.',
        // FROM MY NOTES (Nick's yes, Dec 24, 1:54 pm, his words): shown only while its door is in the picker (reorg/backMenu/notesDoor.ts)
        ...(NOTES_DOOR_ON ? ['From My Notes. When you press Ask, the notes in that window go to DeepSeek, a company in China, which reads them and answers with AI. Nothing else goes with them. This happens only at that press, only after you have agreed, and never with No AI on. Nothing is kept from it but the preset you save.'] : []),
        `With these go our own instructions to the Tutor, which change a little with your theme. DeepSeek's terms for apps built on it do not say whether it trains its models on what we send, or how long it keeps it. Its privacy policy does not cover what apps like Wrizo send. Its terms are under Chinese law. If you use none of these, nothing is sent to DeepSeek.`,
        // the switch's own word (lexicon settingsNoAi); the promise is the server's gate (noAiGate.ts), which tutor-notice-unit.mjs ties to this line
        'Settings has a No AI switch, and with it on none of this is sent.',
        // WHAT WE KEEP of it: the page's thread (journal_entries.tutor, synced), the Project's story facts (projects.tutor), the kept notes (tutor_notes)
        'Feedback you ask for about your writing is kept with that page, in your account. Other talk with the Tutor is no longer saved, unless you press to save it into your writing. Talks from December 2, 2026 or earlier may still be kept with their pages.',
        'We also keep the story facts you save for a Project, any notes you let the Tutor keep, and a note of how far the Tutor has read each page.',
        // WRIZO READ (Nick's yes to these words, Jan 1, 2027, 12:35 pm; signerSignIn.ts; readDoors.ts `arrives`: her name in Read, the first step of both). Wrizo calls Read for nobody who only looks at the Workshop
        'When you join or start a circle, or open Wrizo Read from inside Wrizo, Wrizo gives it your email address, that you are 18 or over, your theme, and an id made just for Read. Read uses the address only for notices about your account. It shows it to no one, and deletes it with your account.',
        // PROMISE (needs Nick's yes): not sold, no ads
        'Nobody else. We do not sell your information, and we do not show ads.',
        // PROMISE (needs Nick's yes): the owner does not read writing
        'The person who runs Wrizo can open the database. We do not read your writing. We look at your account only to fix a problem you have asked us about, or where the law makes us.',
        // TRUST S7b (sentence 5 of Dec 13; Nick's yes, Dec 15, 2:29 pm): dash.opened, written before any number is shown
        'Each time the owner opens the dashboard of totals, we record who, when and which screen. That record is only ever added to.',
        // TRUST S7c (Nick's yes, Dec 15, 2:03 pm: sentence 6): staff_actions, legal-pages-unit L12 and L19. Nobody runs a staff script before this is live
        'When someone at Wrizo does something on your account, such as restoring your account or setting a password at your request, we record the date, what was done and why. You can see that list in Settings.',
      ],
    },
    {
      heading: 'What you can do',
      body: [
        'Take it with you. In Settings, press "Download Everything". You get your writing, the pictures and files you added, and a copy of your account. A very large download comes in parts.',
        `Delete your account. In Settings, press "Delete My Account". You are signed out everywhere at once, and your account disappears from every screen. We keep it for ${F.graceDays} days in case you change your mind. Then it is removed from our database for good. During those ${F.graceDays} days your email address cannot be used for a new account.`,
        // WHAT WRIZO READ HEARS OF IT (Nick's yes to these words, Jan 1, 2027, 12:24 pm; signerEvents.ts)
        'If you press Delete my account, Wrizo tells Wrizo Read straight away that the account is closing, and tells it again if you come back within 14 days. On the fourteenth day, when the account is removed here, Wrizo tells Wrizo Read to delete it too.',
        `Reset your password. Press "Forgot your password?" on the sign-in screen. We email you a link that works once and lasts an hour.`,
        // TRUST S7a (Nick's yes, Dec 15, 2:03 pm: sentence 4): users.totals_out_at, legal-pages-unit L10 and L19
        'In Settings, "Leave me out of the totals" takes your account out of every count that is made from accounts, from the next week counted. Weeks already counted stay as they were. The two daily counts hold no account, and the storage total measures our own disk, so those are kept whole.',
        ASK_US,
      ],
    },
    {
      heading: 'Who Wrizo is for',
      // the second line is sentence 0 of Dec 13 (Nick's yes, Dec 15, 2:29 pm)
      body: [`Wrizo is for writers ${F.adultAge} and older, for now. If you are younger than ${F.adultAge}, please do not make an account.`, 'For now, Wrizo is for writers in the United States only.'],
    },
    {
      heading: 'If this changes',
      // PROMISE (needs Nick's yes): to tell writers inside Wrizo
      body: ['If we change this in a way that matters, we will tell you inside Wrizo, and the date at the top will change.'],
    },
  ],
};

export const TERMS: LegalDoc = {
  title: 'Terms',
  updated: UPDATED,
  intro: [
    'These are the rules for using Wrizo, in plain words. When you make an account, you agree to them.',
    'Wrizo is an early test, called the Alpha, so please read the part about that.',
  ],
  sections: [
    {
      heading: 'Your writing is yours',
      body: [
        'You own what you write. We do not.',
        'You give us permission to do only what Wrizo needs. That means keeping your writing, showing it back to you, and moving it between your devices. It also means passing what a feature needs to the service that makes it work, as the Privacy notice describes. We do not use your writing for anything else.',
      ],
    },
    {
      heading: 'This is an early test',
      body: [
        'Wrizo is in its Alpha. Things will change, break, and sometimes be lost. Please keep your own copy of anything you cannot lose. In Settings, "Download Everything" gives you one in a moment.',
        'We will do our best to look after your work. We cannot promise it will never go wrong.',
      ],
    },
    {
      heading: 'Using Wrizo',
      body: [
        `Wrizo is for writers ${F.adultAge} and older. One account is for one person. Please keep your password to yourself.`,
        'Please do not use Wrizo to break the law, or to harm or harass anyone. Please do not attack or overload the service, and do not try to get into other people\'s accounts or take other people\'s writing.',
      ],
    },
    {
      heading: 'Ending your account',
      body: [
        'You can delete your account at any time, in Settings.',
        'We can close an account that breaks these terms, or end the Alpha. If we can, we will tell you first and give you a way to download your writing.',
      ],
    },
    {
      heading: 'No promises beyond these',
      body: [
        'Wrizo is offered as it is. As far as the law allows, we are not responsible for what you lose or what goes wrong from using it during the Alpha, including lost writing. This does not take away any right the law gives you that cannot be given up.',
      ],
    },
    {
      heading: 'If these change',
      body: ['If we change these in a way that matters, we will tell you inside Wrizo, and the date at the top will change. If you keep using Wrizo after that, you accept the new terms.'],
    },
  ],
};

/** the line above the address at the foot of each notice; the address itself comes from the server and is never written here */
export const CONTACT_LEAD = `Questions, or to ask for your account back within ${F.graceDays} days, write to:`;
