// EVERY PRESET, OUT OF THE DOOR (PRESETS-B; Fable, Dec 27, 2:58 am): short, honest sample words, written once. Section name → words. A script's Section is a list of elements.
// S/A/C/D = scene heading, action, character, dialogue.
const p = (...x) => x.join('\n\n');
const l = (...x) => x.join('\n');
const tp = (title, by, lines = [], words = '') => l(...lines, ...(words ? [`>> ${words}`] : []), '', `>< ${title}`, '>< by', `>< ${by}`);

export const WORDS = {
  // ——— WORK ———
  memo: {
    Header: l('To: All front desk staff', 'From: Dana Ruiz, Office Manager', 'Date: March 3, 2027', 'Subject: New sign-in steps for visitors'),
    Purpose: 'Starting Monday, every visitor signs in at the desk and wears a badge until they leave. This memo says what changes and why.',
    Discussion: p('Twice last month a courier walked to the second floor without anyone knowing they were in the building. Nothing went wrong, but we could not have told the fire crew how many people were inside.', 'The new steps are short. Greet the visitor, ask who they are seeing, have them sign the tablet, print a badge, and call their host. Badges come back to the desk.'),
    'Action Needed': 'Please read the one-page guide in the desk drawer by Friday and tell me about anything that will not work at your shift change.',
  },
  report: {
    'Executive Summary': 'The community garden grew from 18 plots to 31 this year. Volunteer hours rose by a third. The water bill rose faster than both, and we recommend two rain barrels before spring.',
    Introduction: 'This report covers January through December 2026. It is written for the board and for the city office that lends us the lot.',
    Findings: p('All 31 plots were claimed by April, and nine households are on a waiting list.', 'Volunteers logged 640 hours, up from 480. Most of the new hours came from the Saturday work days.', 'Water cost $1,120, up 61 percent, mostly in July and August when two hoses leaked.'),
    Recommendations: p('Install two 200-liter rain barrels on the shed roof before April.', 'Replace both leaking hoses and add a shutoff at each end.', 'Open a second Saturday work day in summer.'),
    Appendix: 'Volunteer hours by month, water bills, and the waiting list are kept in the garden binder.',
  },
  proposal: {
    Summary: 'We propose a twelve-week series of free writing nights at the Elm Street Library for adults who stopped writing and want to start again.',
    'The Problem': 'The library’s writing group meets at 10 a.m. on weekdays. Most working adults cannot come, and the group has shrunk to four.',
    'The Approach': 'Ninety minutes each Tuesday evening: twenty minutes of silent writing, then optional reading aloud, then one short craft idea. No critique unless asked.',
    Timeline: 'Weeks 1–4 build the habit. Weeks 5–8 introduce revision. Weeks 9–12 prepare a small printed booklet and a public reading.',
    Budget: l('Facilitator, 12 evenings: $1,200', 'Printing the booklet: $180', 'Coffee and tea: $96', 'Total: $1,476'),
    Team: 'Ana Aldous taught high school English for eleven years and has run two adult writing circles.',
    'Next Steps': 'If the board approves at its April meeting, we will post flyers in May and begin the first Tuesday in June.',
  },
  'meeting-minutes': {
    Attendees: l('Present: D. Ruiz (chair), M. Okafor, J. Lind, P. Shah', 'Absent: T. Brandt', 'Recorder: P. Shah'),
    Agenda: l('1. Approve February minutes', '2. Spring book sale', '3. Roof leak'),
    Decisions: p('February minutes approved as written.', 'The book sale will be Saturday, May 8, in the parking lot, rain date May 15.', 'The chair will get two roofing quotes before the April meeting.'),
    'Action Items': l('M. Okafor: reserve ten tables by April 1.', 'J. Lind: post the call for donated books by March 20.', 'D. Ruiz: two roofing quotes by April 5.'),
  },
  'blog-post': {
    Headline: '# What I Learned From Writing Badly Every Morning for a Month',
    Introduction: 'I set a timer for fifteen minutes and promised myself I would not fix a single sentence until it rang. Here is what happened.',
    'Section 1': 'The first week was mostly grocery lists and complaints. That was fine. The point was to sit down, not to be good.',
    'Section 2': 'By the second week a story about my aunt’s bakery kept coming back. I stopped fighting it and wrote what I remembered: the radio, the flour in the light.',
    'Section 3': 'Week three was the hard one. I missed two mornings and nearly quit. Writing the misses down, too, got me back.',
    Takeaway: 'Lower the bar until you can step over it half asleep. Raise it later, in revision, when you have something to work with.',
  },
  newsletter: {
    Opening: 'Hello, neighbors. The crocuses are up by the gate, which means it is time to talk about mulch, the spring sale, and the roof.',
    'Main Story': 'The Saturday book sale returns May 8. Last year we sold 900 books and paid for the new children’s rug. Bring boxes of books to the side door any weekday before noon.',
    'Quick Hits': l('Story hour moves to 10:30 starting in April.', 'The copier is fixed.', 'We are looking for two Friday volunteers.'),
    'Sign-Off': 'See you among the shelves. Reply to this message with anything you want in next month’s letter.',
  },
  'news-story': {
    Headline: '# Elm Street Library Will Stay Open Two Evenings a Week',
    Lede: 'The Elm Street Library will keep its doors open until 8 p.m. on Tuesdays and Thursdays starting in June, the town board voted Monday.',
    'Nut Graf': 'The change reverses a cut made in 2024 and follows a petition signed by 412 residents, many of whom said they could not visit during working hours.',
    Body: p('The board voted 4–1 to add $14,000 to the library budget, enough for one part-time evening librarian.', '“I work until five,” said Maria Okafor, who organized the petition. “The library closed at five.”', 'Board member Paul Brandt, who voted no, said the money should go to road repair first.'),
    Background: 'The library cut evening hours two years ago after a state grant expired. Visits fell by about a fifth the following year, according to the library’s annual report.',
  },
  feature: {
    Headline: '# The Man Who Mends the Town’s Fences',
    'Opening Scene': 'At seven in the morning, Walter Lind is already on his knees in somebody else’s yard, a post hole between his boots and a thermos beside him.',
    'Nut Graf': 'For thirty years Lind has repaired fences for anyone who asked, often for the price of lunch. Now, at 74, he is teaching the work to whoever will show up.',
    Body: p('“A fence is a promise to your neighbor,” he says, tamping the dirt with the end of a shovel. He has said it so often that the neighbors say it back to him.', 'His first students were two teenagers who broke a gate and were sent to help fix it. One of them now runs a small fencing business two towns over.'),
    Kicker: 'He wipes the spade on the grass. “Come Saturday,” he says. “Bring gloves. Don’t bring a tape measure. I’ll show you why.”',
  },
  'grant-application': {
    Summary: 'The Quay Street Reading Room asks for $4,000 to stay open two evenings a week for one school year.',
    Need: 'About forty children in our neighborhood have no quiet place to read or do homework after five. The nearest library closes at five.',
    'Goals and Outcomes': 'By June, thirty of these children will have read at least six books each, and twenty will attend weekly.',
    Activities: 'Two trained volunteers will open the room Tuesdays and Thursdays from 5 to 7 p.m., with a read-aloud at 5:30.',
    Evaluation: 'We will count visits and books borrowed each week and ask families two short questions in December and May.',
    'Budget Narrative': p('Lamps and outlets: $300. Shelving: $700. A part-time coordinator, 4 hours a week for 40 weeks: $3,000.', 'The room itself is donated by the Quay Street Church.'),
    'About the Organization': 'We are a neighborhood group of twelve years’ standing, run by volunteers, with a yearly budget under $10,000.',
  },
  'one-pager': {
    'The Point': 'The town should let residents borrow tools from the public works shed the way they borrow books from the library.',
    'Why It Matters': 'Most households use a post-hole digger or a pressure washer once a year. Buying one costs more than the job.',
    'The Evidence': 'A tool library in Millbrook lent 1,900 items in its first year with four losses. Our shed already holds 60 tools that sit unused on weekends.',
    'The Ask': 'A six-month trial: Saturdays from 9 to noon, one volunteer, a sign-out sheet, and $500 for repairs.',
  },
  'decision-memo': {
    'Decision Needed': 'Whether to replace the delivery van this year or repair it once more. Decision needed by April 15.',
    Options: p('A. Repair the transmission: about $2,800, likely one more year of use.', 'B. Buy a used van: about $19,000, three to five years of use.', 'C. Lease: about $520 a month, repairs included.'),
    'Trade-Offs': 'Repairing is cheapest now and riskiest in December, our busiest month. Buying ties up cash we meant for the second oven. Leasing costs most over five years but cannot strand us.',
    Recommendation: 'Lease for two years, then buy once the oven is paid for.',
    'What Happens Next': 'If approved, Sam gets three lease quotes by April 22 and the old van is sold in May.',
  },
  'product-spec': {
    'The Problem': 'Volunteers sign up for shifts on a paper sheet. Two people often take the same shift, and nobody knows until they both arrive.',
    'Who It\'s For': 'The twenty volunteers at the food pantry and the coordinator who schedules them.',
    'What We\'ll Build': 'A shared weekly schedule on the web. Volunteers claim a shift by name; a full shift cannot be claimed again. The coordinator gets a list each Friday.',
    'What We Won\'t': 'No accounts, no reminders by text, no payroll.',
    'How We\'ll Know It Worked': 'No double-booked shifts for two months, and fewer than three calls a week to the coordinator about the schedule.',
    'Open Questions': 'Who updates the schedule when someone calls in sick on a Saturday?',
  },
  'status-update': {
    Done: l('Repainted the reading room.', 'Ordered six new chairs.', 'Trained two volunteers on the evening close.'),
    Next: l('Hang the new signs.', 'Test the evening lights.', 'Invite families for the June opening.'),
    Blocked: 'The electrician cannot come until May 20, so the new outlets wait.',
    'Decisions Needed': 'Do we open in June with the old outlets and one extension cord, or wait two weeks?',
  },
  'op-ed': {
    'The Claim': 'Our town should keep the library open in the evenings, and it should pay for it from the general fund, not from donations.',
    'Why Now': 'The budget is being written this month. Once it passes, the next chance is a year away.',
    'The Evidence': 'Visits fell by a fifth after evening hours were cut. Four hundred residents signed to bring them back. The cost is $14,000, less than we spend resurfacing two blocks of Mill Road.',
    'The Other Side': 'Some say roads come first, and roads matter. But a road waits a season well enough. A nine-year-old with nowhere to do homework does not get the year back.',
    'What Should Happen': 'The board should add the evening line to the budget and stop asking volunteers to hold together what the town decided to build.',
  },
  profile: {
    'The Scene': 'The bakery opens at five. By four, Lena Ortiz has the radio on and the first trays in.',
    'Who They Are': 'Ortiz, 41, came to town with two suitcases and a recipe book in her mother’s handwriting. She has run the bakery on Front Street for nine years.',
    'Why Now': 'This spring she is opening a second counter at the train station, with hours for the people who leave before she used to unlock the door.',
    'The Complication': 'The second counter needs a second baker, and nobody wants the four o’clock shift. “I keep saying it’s the best part of the day,” she says. “Nobody believes me.”',
    'Where It Leaves Them': 'She has hired her nephew for the summer. In September, she says, she will see whether the morning has won him over.',
  },
  explainer: {
    'The Question': 'Why does the river flood the lower street in March but not in June, even after heavier rain?',
    'The Short Answer': 'In March the ground is frozen or soaked, so rain and snowmelt run straight into the river. In June, plants and dry soil drink much of it first.',
    'How It Works': 'A frozen field behaves like a parking lot. Water sheets off it. By June, roots and earthworm channels let the same field hold inches of rain.',
    'What\'s Disputed': 'Whether the new culvert made March floods worse. The county says no; two residents’ photographs suggest the water now arrives an hour sooner.',
    'What Happens Next': 'The county will install a river gauge in April and report after next spring.',
  },
  'how-to-guide': {
    'What You\'ll Be Able to Do': 'Replace a broken sash cord in an old wooden window in under an hour.',
    'What You Need': l('A flat screwdriver and a small pry bar', 'New sash cord, about 8 feet', 'A utility knife', 'Masking tape and a pencil'),
    Steps: p('1. Score the paint around the inner stop and pry it off gently.', '2. Lift out the lower sash and rest it on a chair.', '3. Open the pocket cover and pull out the weight.', '4. Tie the new cord to the weight, feed it over the pulley, and knot it into the sash groove.', '5. Refit the sash and the stop.'),
    'If It Goes Wrong': 'If the sash rises on its own, the cord is too short. If it drops, the knot slipped; tie a stopper knot.',
    'What Next': 'Do the other side while the stop is off. The second cord is usually not far behind the first.',
  },
  investigation: {
    'The Finding': 'For three years the county paid to plow a road that was closed to traffic the entire time.',
    'How We Know': 'Invoices show 41 plowings of Upper Hollow Road between 2024 and 2026. A county order, dated October 2023, closed the road after a washout. It was never reopened.',
    'The Response': 'The contractor said it plowed what was on its route sheet. The road supervisor said the sheet “should have been updated” and declined to say by whom.',
    'Why It Matters': 'The plowing cost $9,200, about what the county says it lacks to fix the washout.',
    'How We Reported This': 'We requested invoices and closure orders under the state records law and walked the road twice in February.',
  },
  column: {
    'The Hook': 'My father kept every key that ever came into our house, and I have finally understood why.',
    'The Point': 'A key you do not throw away is a door you have not given up on.',
    'The Turn': 'Last week I found the one for a shed that burned down before I was born. I almost threw it out. Then I thought about who had carried it.',
    'The Landing': 'It is back in the drawer. Some doors are only for remembering, and that is a fine thing for a drawer to hold.',
  },
  'case-study': {
    'The Client': 'Ortiz Bakery, a two-person bakery on Front Street.',
    'The Challenge': 'Lines at 8 a.m. were so long that commuters gave up, while bread went unsold at 2 p.m.',
    'What We Did': 'We set up a preorder shelf by the door, moved the bread bake thirty minutes later, and added a pickup window at the station.',
    'The Result': 'Morning walkaways fell by about half in six weeks, and afternoon waste dropped from 22 loaves a day to 7.',
    'In Their Words': '“I stopped apologizing at eight,” said Lena Ortiz. “And I stopped throwing bread away at two.”',
  },
  'cover-letter': {
    'Why This Role': p('Dear Ms. Okafor,', 'I am writing about the junior editor post you listed on Monday. I have read your magazine since college, and it is the reason I learned to cut my own sentences.'),
    'Why Me': 'For two years I edited our student paper. I managed six writers, cut a forty-page issue to thirty-two in one night, and never missed a print date. I check names twice.',
    'The Ask': p('I would be glad to talk this week. My résumé is attached.', l('Sincerely,', 'Ada Marsh')),
  },
  bio: {
    Short: 'Ada Marsh writes about small towns and the people who keep them running. Ada lives on Quay Street with a very old dog.',
    Long: p('Ada Marsh is a writer and former high school English teacher whose essays have appeared in regional magazines and in the county paper’s Sunday column.', 'Ada grew up over a hardware store and still likes the smell of cut keys. Ada’s first collection, about neighbors who mend things, is in progress.'),
  },
  'project-brief': {
    Goal: 'A printed walking map of the old mill district for visitors, ready by June.',
    Audience: 'Day visitors with an hour or two, many with children, some with strollers.',
    Scope: 'One folded sheet, two sides: a map with eight stops and a short paragraph for each. No app, no audio.',
    Deliverables: l('Draft text for eight stops', 'A hand-drawn map', 'Print-ready file, 11 × 17 inches'),
    Timeline: l('April 10: text draft', 'May 1: map draft', 'May 20: to the printer'),
    'Who Decides': 'The historical society president approves the final file.',
  },
  'press-release': {
    Headline: '# Quay Street Reading Room to Open Two Evenings a Week',
    'Dateline and Lead': 'MILLBROOK, March 3, 2027 — The Quay Street Reading Room will open Tuesday and Thursday evenings starting in June, giving neighborhood children a quiet place to read after school.',
    Body: 'The room, donated by Quay Street Church, will be staffed by two trained volunteers from 5 to 7 p.m. A read-aloud begins at 5:30.',
    Quote: '“Forty children here have nowhere quiet after five,” said coordinator Dana Ruiz. “Now they will.”',
    About: 'The Quay Street Reading Room is a volunteer group founded in 2015 to lend books and company to its neighbors.',
    Contact: l('Dana Ruiz, Coordinator', 'dana.ruiz@example.com', '(555) 0100'),
  },
  faq: {
    'Question 1': 'Any child in the neighborhood, with a parent’s name on the sign-in sheet.',
    'Question 2': 'No. Books and snacks are free.',
    'Question 3': 'Yes, and we hope some will read aloud.',
    'Question 4': 'There is a table and good light. Volunteers help with reading, not with answers.',
    'Question 5': 'Write to the coordinator. We ask for one evening a month and a short background check.',
    // the preset says: rename each Section to its question
    __names: { 'Question 1': 'Who can use the reading room?', 'Question 2': 'Does it cost anything?', 'Question 3': 'Can parents stay?', 'Question 4': 'What if my child has homework?', 'Question 5': 'How do I volunteer?' },
  },
  resume: {
    'Name and Contact': l('Ada Marsh', '14 Quay Street, Millbrook', 'ada.marsh@example.com · (555) 0142'),
    Experience: p(l('Line Cook, The Green Door, 2023–present', 'Run the grill station on the dinner shift, about 90 covers a night.', 'Rewrote the prep list and cut food waste by half.'), l('Line Cook, Harbor Diner, 2020–2023', 'Trained four new cooks. Opened the kitchen five mornings a week.')),
    Education: 'Millbrook Technical College, Culinary Arts certificate, 2020',
    Skills: 'Knife work, stock and sauces, ordering and inventory, food safety certification (current), Spanish (conversational).',
  },
  'book-review': {
    'The Book': 'The Late Ferry follows a lighthouse keeper’s daughter through one winter after the ferry stops running.',
    'What It Tries to Do': 'It wants to show how a small place keeps itself company when the outside stops arriving.',
    'Does It Work': 'Mostly, and beautifully. The chapter where the whole village reads one old newspaper aloud is worth the price. The last forty pages hurry: the thaw comes before we have felt the cold long enough.',
    'Who It\'s For': 'Readers who like weather, neighbors, and novels that let people finish their sentences.',
  },
  'business-plan': {
    Summary: 'Spoke is a bicycle repair stall at the Saturday market that intends to become a shop in its second year.',
    'The Business': 'Owned and run by Sam Lind, with one part-time helper in summer. Licensed for market vending.',
    'The Market': 'About 1,200 households within a mile; the nearest bike shop is eight miles away.',
    'Products and Services': 'Flat repair $15, tune-up $45, used bikes restored and sold from $80.',
    'Marketing and Sales': 'A chalk sign at the market, a card with every repair, and a free air pump that brings people to the table.',
    Operations: 'Saturdays 8 to 1, April through October. Parts ordered Mondays.',
    Money: 'Start-up $3,400 for tools and a stand. Breaks even at about 14 repairs a Saturday.',
  },

  // ——— EVERYDAY ———
  speech: {
    Opening: 'Look around this room. Count the people who have borrowed a ladder from someone else here.',
    'The Point': 'A town is not its roads. It is the list of people you can call at nine at night.',
    'The Story': 'When the ferry stopped running, the Okafors opened their freezer to the whole lane and kept a tally on the back of a calendar. Nobody ever added it up.',
    'The Ask': 'This spring, take one neighbor’s number you do not have yet.',
    'The Close': 'And when they call at nine about a ladder, pick up.',
  },
  toast: {
    'Who You Are': 'For those who don’t know me, I’m Priya, and I’ve been borrowing Jess’s sweaters since freshman year.',
    'The Story': 'The night before our worst exam, Jess made soup at 2 a.m. and quizzed me until I could say the whole Krebs cycle with my mouth full.',
    'The Wish': 'So here is to Jess and Tom: may there always be soup, and may someone always stay up with you.',
  },
  eulogy: {
    'Who They Were': 'My grandmother kept every key she ever owned, in a tin that said Danish Butter Cookies.',
    'A Story': 'When I was seven she let me try them all on the shed. It took an hour. When one finally turned, she cheered as if I had opened a bank.',
    'What They Leave': 'She left us patience, and a drawer full of keys, and the habit of trying one more.',
    Goodbye: 'Goodbye, Nana. We will keep trying them.',
  },
  letter: {
    Letter: p('14 Quay Street, Millbrook', 'March 3, 2027', 'Dear Mr. Vale,', 'I am writing about the fence between our yards, which came down in the storm on Sunday. I have photographs and would be glad to split the cost of a new one, as we did in 2019.', 'Walter Lind can start the week of the 15th if that suits you. Please let me know by Friday.', l('With thanks,', 'Ada Marsh')),
  },
  recipe: {
    'About It': 'My grandmother’s lentil soup, made on cold Sundays and whenever anyone had a cold.',
    Ingredients: l('2 tablespoons olive oil', '1 onion, chopped', '2 carrots, diced', '2 cloves garlic', '1 cup brown lentils', '5 cups water or stock', '1 lemon', 'Salt and pepper'),
    Steps: p('1. Soften the onion and carrots in the oil over medium heat until the onion turns glassy.', '2. Add the garlic for one minute, then the lentils and water.', '3. Simmer 35 minutes, until the lentils give way when pressed.', '4. Salt, pepper, and the juice of half the lemon.'),
    Tips: 'It is better the next day. Add water when you warm it.',
  },
  obituary: {
    'The Announcement': 'Walter J. Lind, 79, of Millbrook, died peacefully at home on March 1, 2027, with his family beside him.',
    'Their Life': 'Born in 1947 above his father’s hardware store, Walter drove the Route 9 school bus for twenty-six years and knew every child on it by name. In retirement he mended fences for anyone who asked, usually for the price of lunch.',
    'Those They Leave': 'He is survived by his daughter, Ellen; his sons, Mark and Sam; five grandchildren; and his sister, June. His wife, Rose, died in 2019.',
    'The Service': 'A service will be held Saturday, March 6, at 11 a.m. at Quay Street Church. Gifts may be made to the Quay Street Reading Room.',
  },
  sermon: {
    'The Reading': '“Or what woman having ten silver coins, if she loses one, does not light a lamp and sweep the house and seek diligently until she finds it?” (Luke 15:8)',
    'The Way In': 'You have all looked for something small in a big dark house. You know that sweeping.',
    'What It Meant': 'A coin was a day’s wage. The woman does not shrug at nine out of ten. She lights a lamp she must pay for and searches until she finds it.',
    'What It Asks of Us': 'This town lost its mill. It is tempting to count who is left and call it enough. The story will not let us.',
    'To Carry Home': 'This week, light one lamp for one person who has slipped out of sight.',
  },
  'wedding-vows': {
    'How It Began': 'You fixed my bike in the rain without being asked and refused the five dollars.',
    'What I Love in You': 'You put the porch light on before I know I’ll be late. You read the last page first and pretend you didn’t.',
    'My Promises': 'I promise to keep the light on for you, too. To tell you the truth kindly and soon. To go on finding out who you are.',
  },

  // ——— STORY ———
  'short-story': {
    'Part 1': p('The ferry had not come in nine days, and the whole lane had begun to pretend it was not waiting.', '“Tomorrow,” said Mrs. Aldous, to no one, and turned the kettle down.'),
    'Part 2': p('Nora walked to the pier at noon anyway. The boards were white with salt. Someone had tied a child’s red mitten to the rail, so that it would be found.', 'She stood there until her hands hurt and then took the mitten home.'),
    'Part 3': p('On the tenth morning the horn came out of the fog, long and foolish and late, and nobody said a word about having waited.'),
  },
  novel: {
    'Front Matter': tp('The Late Ferry', 'Ada Marsh', ['Ada Marsh', '14 Quay Street', 'Millbrook', 'ada.marsh@example.com'], 'About 70,000 words'),
    'Chapter 1': p('The ferry had not come in nine days, and the whole island had begun to pretend it was not waiting.', 'Nora Vale counted the tins on the shelf every morning and then counted them again, so that her father would not see her do it.'),
    'Chapter 2': p('“There’s the generator,” her father said. “There’s the radio. There’s your mother’s jam.” He named these things like saints.', 'The radio gave weather for places far inland and, once, a song from a dance neither of them had gone to.'),
    'Chapter 3': p('On the tenth day the fog did not lift at all, and Nora rang the bell every quarter hour until her arms shook.'),
  },
  'personal-essay': {
    Opening: 'My father kept every key that came into our house, and for thirty years I thought it was because he was careless.',
    Turn: 'After he died I sorted them on the kitchen table: the car we sold in 1994, the shed that burned, the bike lock I forgot the number to. None of them opened anything I still had.',
    Reflection: 'I kept them all. It turns out I am not careless either. I am only unwilling to say a door is gone.',
  },
  memoir: {
    'Chapter 1': 'We lived above the hardware store until I was nine, and I learned to tell the hour by the bell on the door.',
    'Chapter 2': 'My mother cut keys on a grinder that screamed. Customers covered their ears; I never did. I wanted to be the one who could make a copy of anything.',
    'Chapter 3': 'The year the store closed, she gave me the last blank key, brass and smooth, that had never been cut to fit a single lock.',
  },
  'flash-fiction': {
    Story: p('The last bus left at 11:10, and the man on the bench had missed it on purpose.', 'He had a paper bag of peaches and nowhere he needed to be, and when the girl with the broken suitcase sat down crying, he held out the bag without looking at her.', '“They’re bruised,” he said. “All the good ones are.”', 'She took two.'),
  },
  novella: {
    'Part One': 'The lighthouse was automated in the spring, and Ines, who had kept it for nineteen years, was given a plaque and three months to leave.',
    'Part Two': 'She did not pack. She scrubbed the lens stairs, though nobody climbed them now, and kept the log as before: wind, tide, visibility, one gull with a crooked foot.',
    'Part Three': 'In June she left the log open on the desk at the last entry, which read only: Clear. Somebody will want to know.',
  },
  'lyric-essay': {
    'Section 1': 'Salt on the rail. Salt on the spoon. Salt in my grandmother’s apron pocket, loose, for the doorstep.',
    'Section 2': 'She said it kept things out. I did not ask which things. Children know better than to ask which things.',
    'Section 3': 'A tide is a sentence that keeps starting over.',
    'Section 4': 'When she was gone we swept the step, and nobody salted it, and nobody came in.',
    'Section 5': 'Still. Some nights I find a little in the pocket of the coat I never wear.',
  },
  'collage-essay': {
    'Fragment 1': 'A receipt for two coffees, 1998, from a station that no longer has a café.',
    'Fragment 2': 'My mother’s handwriting on a jar: PLUM, the M trailing off.',
    'Fragment 3': 'The radio weather for places we never went.',
    'Fragment 4': 'A voicemail I will not delete and do not play.',
    'Fragment 5': 'A button from a coat I gave away.',
    'Fragment 6': 'The ferry timetable, winter, two sailings crossed out.',
    'Fragment 7': 'All of it in a shoebox marked TAXES.',
  },
  'linked-stories': {
    'Title Page': tp('Quay Street', 'Ada Marsh', ['Ada Marsh', '14 Quay Street', 'Millbrook'], 'About 40,000 words'),
    'Story 1': 'The Okafors’ freezer was the first thing on Quay Street to become public property, the winter the ferry stopped.',
    'Story 2': 'Walter Lind drove Route 9 for twenty-six years and remembered every child by the seat they chose.',
    'Story 3': 'Lena Ortiz opened at five because her mother had, and because at five nobody asked her anything.',
    'Story 4': 'The boy who broke the gate was sent to help mend it, and stayed four summers.',
    'Story 5': 'Nobody on Quay Street could say who first tied the red mitten to the pier.',
    Acknowledgments: 'Thank you to the neighbors who lent me their stories and, twice, their ladders.',
  },
  'memoir-in-essays': {
    'Essay 1': 'Keys. My father kept every one.',
    'Essay 2': 'Peaches. On the night bus, a stranger gave me two.',
    'Essay 3': 'The radio, and the weather of places far inland.',
    'Essay 4': 'My mother’s plum jam and the letter M.',
    'Essay 5': 'What I did not ask my grandmother.',
    'Essay 6': 'A blank brass key, still uncut.',
  },
  'nonfiction-book': {
    Introduction: 'Most repair is invisible. A town holds together because someone tightened a hinge before it failed.',
    'Chapter 1': 'The fence: what it promises and to whom.',
    'Chapter 2': 'The freezer: food as a ledger nobody adds up.',
    'Chapter 3': 'The ladder: the smallest unit of trust.',
    'Chapter 4': 'The key: access, and who keeps it.',
    'Chapter 5': 'The bell: how a place knows what time it is.',
    'Chapter 6': 'The road: what gets plowed and why.',
    'Chapter 7': 'The library light left on until eight.',
    'Chapter 8': 'The roof: paying for what you cannot see leak.',
    Conclusion: 'Keep the list of people you can call at nine. Add a name each spring.',
    Notes: 'Interviews conducted in Millbrook, 2025–2026.',
  },
  'nonfiction-book-proposal': {
    Overview: 'Mending: A Small Town’s Guide to Keeping Itself is a narrative nonfiction book about informal repair, about 70,000 words.',
    'The Reader': 'Readers of place-based essays and of books about community, especially those who have just moved somewhere new.',
    'Comparable Books': 'Books on neighborliness and on repair sell steadily; this one pairs both with reporting from one street.',
    'About the Author': 'Ada Marsh is a former teacher whose Sunday column has followed Quay Street for six years.',
    'Chapter Outline': '1. The Fence. 2. The Freezer. 3. The Ladder. 4. The Key. 5. The Bell. 6. The Road. 7. The Library. 8. The Roof.',
    'Sample Chapter': 'At seven in the morning, Walter Lind is already on his knees in somebody else’s yard.',
  },
  'fan-fiction': {
    'Author\'s Note': 'Set after the lighthouse series ends. No spoilers past episode six. Thanks to my beta reader.',
    'Chapter 1': p('Ines did not mean to go back to the tower, and she told herself so for the whole climb.', 'The log was still open where she had left it. Someone had written under her last line, in blue: Still clear.'),
    'Chapter 2': '“You were supposed to be gone,” said the voice on the radio, and it sounded, she thought, very pleased that she was not.',
  },
  'picture-book': {
    'Opening Spreads': p('Pip was a small goat who liked quiet.', 'Every morning, Farmer June tied a bell around Pip’s neck.'),
    'The Want': p('But Pip did not want to jingle. Pip wanted to sneak.'),
    'Three Tries': p('Pip hid the bell in the hay. The hay jingled.', 'Pip gave the bell to the hen. The hen jingled, and was not pleased.', 'Pip dropped it in the pond. The frogs complained all night.'),
    'The Turn': p('Then one foggy morning, little Bo got lost. Pip put the bell back on and rang, and rang, until Bo came home.'),
    'The Last Page': p('Now Pip jingles. Except on Tuesdays. On Tuesdays, Pip sneaks.'),
  },

  // ——— POEM ———
  poem: { Poem: l('The ferry’s late again.', 'My mother sets the kettle down', 'as if it, too, were waiting', 'for a horn across the gray.', '', 'We do not say the word tomorrow.', 'We count the tins.', 'We leave the porch light on', 'for a boat that cannot see it.') },
  'poetry-collection': {
    'Title Page': tp('Low Water', 'Ada Marsh', ['Ada Marsh', '14 Quay Street', 'Millbrook']),
    'Poem 1': l('Keys', '', 'Every one he ever carried', 'lies in the butter tin,', 'opening nothing,', 'keeping everything.'),
    'Poem 2': l('Salt', '', 'A little in the pocket', 'for the doorstep,', 'for whatever', 'we would not name.'),
    'Poem 3': l('Night Bus', '', 'Bruised peaches', 'in a paper bag.', 'Take two, he said.', 'I did.'),
    'Poem 4': l('Bell', '', 'The door rang noon.', 'The grinder screamed.', 'I did not cover my ears.'),
    'Poem 5': l('Low Water', '', 'The sand shows', 'what it kept:', 'a red mitten,', 'a bottle, a spoon.'),
    Notes: 'Poem 3 is for a stranger on the last bus, 2019.',
    Acknowledgments: 'Thanks to the editors of the county paper, where “Keys” first appeared.',
  },
  song: {
    'Verse 1': l('The boat’s not coming, so we wait,', 'the kettle singing low and late,', 'my father naming all we’ve got:', 'the lamp, the jam, the coffee pot.'),
    Chorus: l('Leave it on, leave it on,', 'the little light till the fog is gone.', 'If you’re out there on the gray,', 'leave it on, we’ll find the way.'),
    'Verse 2': l('A mitten tied along the rail,', 'a bell that answers every gale,', 'and no one says the word aloud,', 'we just keep looking through the cloud.'),
    Bridge: l('Tomorrow is a word we keep', 'folded small, and then we sleep.'),
  },

  // ——— PAPER ———
  'academic-research': {
    'Title Page': l('', '', '', '>< **Evening Library Hours and Visits by Working Adults**', '', '>< Ada Marsh', '>< Millbrook College', '>< SOC 210', '>< Professor Vale', '>< March 3, 2027'),
    Abstract: 'We compared visit counts at one town library before and after evening hours were cut. Visits fell by 19 percent, mostly after 5 p.m. visits disappeared and did not move to other hours.',
    Introduction: 'Public libraries often cut evening hours first when budgets shrink. It is unclear whether visitors shift to daytime or stop coming.',
    Methods: 'We used door counts for 2023 and 2025 from the library’s annual reports and a one-day survey of 62 visitors.',
    Results: 'Total visits fell from 41,200 to 33,400. Daytime visits rose by only 2 percent.',
    Discussion: 'Most evening visitors did not replace their visits. The door count cannot tell who they were; the survey suggests many work days.',
    Conclusion: 'Evening hours serve people that daytime hours cannot reach. A trial restoring two evenings would test this.',
    Appendix: 'Survey questions: How often did you visit before 2024? When can you visit now?',
  },
  'argumentative-essay': {
    Introduction: 'Schools should start later for teenagers, not as a comfort but because the evidence about sleep and learning is strong.',
    Background: 'Many high schools begin before 8 a.m. Teenagers’ sleep cycles shift later at puberty.',
    'Claim and Evidence 1': 'Later starts give students more sleep. Districts that moved start times report longer sleep on school nights.',
    'Claim and Evidence 2': 'More sleep improves attention and attendance. Several districts saw fewer first-period absences.',
    'Claim and Evidence 3': 'Driving is safer. Studies have linked later starts to fewer teen crashes in some counties.',
    Counterargument: 'Later starts push back sports and after-school jobs and complicate bus schedules.',
    Rebuttal: 'These are real costs, but they are problems of scheduling. A tired student is a problem of health.',
    Conclusion: 'A start time of 8:30 or later is a modest change with large returns.',
  },
  'literature-review': {
    Introduction: 'This review looks at research on evening hours at small public libraries.',
    'Theme 1': 'Access: several studies find that evening hours serve working adults who cannot visit by day.',
    'Theme 2': 'Cost: staffing evenings is the largest expense named by library directors.',
    'Theme 3': 'Children: after-school use clusters between 3 and 6 p.m.',
    Gaps: 'Few studies follow the same patrons before and after a cut.',
    Conclusion: 'The evidence supports evening access but says little about which evenings matter most.',
  },
  'class-essay': {
    Introduction: 'In the story, the lighthouse keeper’s log matters more than the lamp, because it is how she stays a keeper after the job is gone.',
    'Body 1': 'First, she keeps writing when no one will read it. The entries grow shorter but never stop.',
    'Body 2': 'Second, the log records small living things, like the gull with a crooked foot, as carefully as the weather.',
    'Body 3': 'Third, the last entry speaks to a future reader: “Somebody will want to know.”',
    Conclusion: 'The log is her way of keeping watch. The lamp can be automated; attention cannot.',
  },
  'thesis-or-dissertation': {
    'Title Page': l('', '', '', '>< Keeping the Light On', '>< Evening Access and Civic Life in Small Libraries', '', '', '', '>< A dissertation submitted to Millbrook University', '>< Doctor of Philosophy', '', '', '', '>< Ada Marsh', '>< Advisor: Professor Vale', '', '', '', '>< 2027'),
    Abstract: 'This dissertation examines what happens to civic life when small libraries cut evening hours, using door counts, interviews and minutes from four towns.',
    'Chapter 1': 'The problem of the closed door: why hours are a civic question.',
    'Chapter 2': 'What the literature says about access, and where it stops.',
    'Chapter 3': 'Methods: four towns, three years, sixty interviews.',
    'Chapter 4': 'Findings: evening visitors do not move to the daytime.',
    'Chapter 5': 'Conclusion: what a town decides when it decides when to close.',
  },
  'lab-report': {
    'Title Page': l('', '', '', '>< **Effect of Water Temperature on Sugar Dissolving Time**', '', '>< Ada Marsh', '>< Chemistry 1, Period 3', '>< Mr. Lind', '>< March 3, 2027'),
    Aim: 'To find out how water temperature changes the time a sugar cube takes to dissolve without stirring.',
    Method: 'One cube was placed in 200 mL of water at 5, 20, 40 and 60 °C. Each temperature was timed three times.',
    Results: l('5 °C: 412 s average', '20 °C: 268 s average', '40 °C: 143 s average', '60 °C: 79 s average'),
    Discussion: 'Warmer water dissolved the cube faster, as expected, since molecules move faster and collide more often. Convection currents may have added to the effect at 60 °C.',
  },
  'research-proposal': {
    'Title Page': l('', '', '', '>< **Who Comes After Five? Evening Use of Small Libraries**', '', '>< Ada Marsh', '>< Millbrook College', '>< Spring 2027'),
    'The Question': 'Do visitors who lose evening hours shift to other times, or stop coming?',
    Background: 'Door counts fall after cuts, but counts cannot say who stopped.',
    Method: 'A panel survey of 100 cardholders, before and six months after a change in hours.',
    Timeline: 'April: recruit. May: first survey. November: second survey. December: analysis.',
    'What It Will Add': 'The first before-and-after picture of the same patrons in a town this size.',
  },
  'lesson-plan': {
    Goal: 'Students will write an opening line that raises a question a reader wants answered.',
    'What They Already Know': 'They can name a story’s setting and character.',
    Activity: 'Read five opening lines aloud. In pairs, students say what question each one raises, then write three of their own.',
    Check: 'Each student reads their best line; a partner states the question it raises.',
    'Next Time': 'Turn one line into a first paragraph.',
  },
  'personal-statement': {
    Opening: 'The first thing I ever repaired was a toaster, and it worked for nine days.',
    'What Happened': 'On the tenth it smoked. I took it apart again on the kitchen floor and found the wire I had pinched.',
    'What It Changed': 'Since then I check my own work before I call it done, and I keep a notebook of what failed and why.',
    'Why Here': 'Your program lets first-year students work in the repair lab. That is where I want to make my next nine-day mistake, and learn from it faster.',
  },
  'annotated-bibliography': {
    'Source 1': p('Marsh, Ada. “Evening Hours and the Working Patron.” County Review 12, no. 3 (2025): 14–22.', 'Argues that evening hours serve a distinct group. Small sample but careful; useful for framing my question.'),
    'Source 2': p('Vale, Robert. Libraries After Dark. Millbrook: Quay Press, 2024.', 'A book-length case for late opening with budgets from six towns. Strong on costs.'),
    'Source 3': p('Town of Millbrook. Library Annual Report. 2025.', 'Door counts by hour. Primary data for my analysis.'),
    'Source 4': p('Okafor, Maria. “A Petition and a Door.” Millbrook Courier, March 8, 2026.', 'Residents’ accounts; good for quotes, not for numbers.'),
    'Source 5': p('Lind, Sam. Interview by the author, April 2, 2026.', 'A patron who stopped coming after the cut.'),
  },

  // ——— SCRIPT ———
  treatment: {
    Logline: 'When the ferry stops running, a lighthouse keeper’s daughter must keep a village fed and hopeful through one long winter.',
    'The World': 'A small island off a cold coast, one pier, one radio, weather that decides everything.',
    Characters: 'Nora, 17, practical and stubborn. Her father, who names supplies like saints. Mrs. Aldous, who will not say tomorrow.',
    'Act One': 'The ferry fails to come. The village pretends it is not waiting.',
    'Act Two': 'Food runs low. Nora organizes the freezers; her father takes the boat out against her wishes.',
    'Act Three': 'Fog, the bell, and a horn on the tenth morning.',
    Tone: 'Quiet, wry, weather-beaten, finally warm.',
  },
  'series-bible': {
    Logline: 'A street that mends itself, one household a week.',
    'The World': 'Quay Street, a harbor town losing its mill and keeping its neighbors.',
    Characters: 'Walter, the fence mender. Lena, the baker. Nora, home from college and unsure why.',
    'The Pilot': 'A storm takes down the fence between two households that have not spoken in six years.',
    'Season One': 'Each episode mends one thing and breaks another.',
    'Future Seasons': 'The mill site is sold; the street must decide what to fight for.',
    'Why Now': 'Audiences want company and competence, and towns like this are deciding what they are.',
  },
  'podcast-episode': {
    'Cold Open': '“I plowed it because it was on the sheet.” That’s a man describing a road that had been closed for three years.',
    Intro: 'I’m Ada Marsh, and this is Quay Street, a show about the small machinery of a town.',
    'Segment 1': 'The invoices: forty-one plowings of a road nobody could drive.',
    'Segment 2': 'The route sheet, and the office that was supposed to update it.',
    'Segment 3': 'What it would cost to fix the washout instead.',
    Outro: 'If there’s a closed road near you, write to us. Next week: the culvert.',
  },
  monologue: {
    Monologue: p('NORA, at the lighthouse door, to her father, who has already put on his coat.', '“You don’t get to go out there and call it for us. I counted the tins. I know what we have. What we don’t have is another one of you. So sit down. Sit down and name the things on the shelf like you do, and let the ferry be late without you in the water.”'),
  },
  'screenplay-feature': {
    'Act One': [['S', 'EXT. ISLAND PIER - DAY'], ['A', 'Fog. A red mitten tied to the rail. NORA (17) stares out at nothing.'], ['C', 'NORA'], ['D', 'Nine days.'], ['C', 'MRS. ALDOUS'], ['D', 'Don’t count. It hears you.']],
    'Act Two A': [['S', 'INT. KITCHEN - NIGHT'], ['A', 'Tins in a row on the table. FATHER touches each one.'], ['C', 'FATHER'], ['D', 'Beans. Peaches. Your mother’s jam.'], ['C', 'NORA'], ['D', 'Don’t open the jam.']],
    'Act Two B': [['S', 'EXT. SEA - DAWN'], ['A', 'A small boat in a gray chop. No sign of the ferry.']],
    'Act Three': [['S', 'INT. LIGHTHOUSE - MORNING'], ['A', 'Nora rings the bell. A horn answers, long and foolish and late.']],
  },
  'tv-half-hour': {
    'Cold Open': [['S', 'INT. BAKERY - 4 A.M.'], ['A', 'LENA slides a tray into the oven. Her nephew SAM sleeps on a flour sack.'], ['C', 'LENA'], ['D', 'It’s the best part of the day.'], ['C', 'SAM'], ['D', '(eyes shut) It’s the worst part of the night.']],
    'Act One': [['S', 'INT. BAKERY - LATER'], ['A', 'A line out the door.']],
    'Act Two': [['S', 'EXT. TRAIN STATION - DAY'], ['A', 'Sam, alone at the new counter, sells one roll to a pigeon.']],
    Tag: [['S', 'INT. BAKERY - CLOSING'], ['A', 'Lena sets an alarm for him. He does not object.']],
  },
  'tv-hour': {
    Teaser: [['S', 'EXT. UPPER HOLLOW ROAD - NIGHT'], ['A', 'A plow roars past a ROAD CLOSED sign without slowing.']],
    'Act One': [['S', 'INT. COUNTY OFFICE - DAY'], ['C', 'ADA'], ['D', 'Who updates the route sheet?'], ['C', 'SUPERVISOR'], ['D', 'It should have been updated.']],
    'Act Two': [['S', 'INT. ADA’S CAR - DAY'], ['A', 'Invoices fanned across the seat. Forty-one.']],
    'Act Three': [['S', 'EXT. WASHOUT - DUSK'], ['A', 'Where the road ends, a drop to the creek.']],
    'Act Four': [['S', 'INT. BOARD ROOM - NIGHT'], ['A', 'A vote. Hands go up one at a time.']],
    'Act Five': [['S', 'EXT. ROAD - MORNING'], ['A', 'A surveyor’s flag, bright orange, in the mud.']],
  },
  'short-film': {
    Beginning: [['S', 'INT. BUS STATION - NIGHT'], ['A', 'A MAN (60s) watches the last bus leave. He does not get up.']],
    Middle: [['A', 'A GIRL drags a suitcase with one wheel to the bench and cries.'], ['C', 'MAN'], ['D', 'They’re bruised. All the good ones are.']],
    End: [['A', 'She takes two peaches. They sit until the lights go off.']],
  },
  'stage-play': {
    'Title Page': tp('Low Water', 'Ada Marsh', ['Ada Marsh', '14 Quay Street', 'Millbrook']),
    Characters: l('NORA, seventeen', 'FATHER, the lighthouse keeper', 'MRS. ALDOUS, a neighbor'),
    Setting: 'A kitchen on a small island, a winter without the ferry.',
    'Act One': [['A', 'A table with tins in a row. FATHER counts them.'], ['C', 'FATHER'], ['D', 'Beans. Peaches. Your mother’s jam.'], ['C', 'NORA'], ['D', 'Don’t open the jam.']],
    'Act Two': [['A', 'Dawn. The bell, offstage.'], ['C', 'NORA'], ['D', 'Listen.'], ['A', 'A horn, long and late.']],
  },
  'one-act-play': {
    'Title Page': tp('The Last Bus', 'Ada Marsh', ['Ada Marsh', '14 Quay Street']),
    Characters: l('MAN, sixties', 'GIRL, nineteen'),
    Setting: 'A bus station at night. One bench.',
    'The Play': [['A', 'The last bus pulls away. The MAN stays seated.'], ['C', 'GIRL'], ['D', 'Was that the last one?'], ['C', 'MAN'], ['D', 'That was the last one.'], ['A', 'He holds out a paper bag.'], ['C', 'MAN'], ['D', 'They’re bruised.']],
  },
  'ten-minute-play': {
    'Title Page': tp('Route Sheet', 'Ada Marsh', ['Ada Marsh', '14 Quay Street']),
    Characters: l('ADA, a reporter', 'SUPERVISOR, county roads'),
    'The Play': [['A', 'An office. A filing cabinet that will not close.'], ['C', 'ADA'], ['D', 'Forty-one times.'], ['C', 'SUPERVISOR'], ['D', 'It was on the sheet.']],
  },
};

// the name a writer would give each Page (Fable, 3:45: "Spring Report", "Minutes, March 3")
export const TITLES = {
  'short-story': 'The Ninth Day', novel: 'The Late Ferry', 'personal-essay': 'Keys', memoir: 'Over the Hardware Store', 'flash-fiction': 'Peaches', novella: 'The Last Keeper', 'lyric-essay': 'Salt', 'collage-essay': 'Shoebox', 'linked-stories': 'Quay Street', 'memoir-in-essays': 'Six Keys', 'nonfiction-book': 'Mending', 'nonfiction-book-proposal': 'Mending: A Book Proposal', 'fan-fiction': 'Still Clear', 'picture-book': 'Pip Sneaks',
  treatment: 'Low Water', 'series-bible': 'Quay Street: Series Bible', 'podcast-episode': 'Episode 3: The Closed Road', monologue: 'Stay Ashore', 'screenplay-feature': 'Low Water', 'tv-half-hour': 'Front Street: Pilot', 'tv-hour': 'Upper Hollow', 'short-film': 'The Last Bus', 'stage-play': 'Low Water', 'one-act-play': 'The Last Bus', 'ten-minute-play': 'Route Sheet',
  poem: 'The Ferry’s Late', 'poetry-collection': 'Low Water', song: 'Leave It On',
  'academic-research': 'Evening Library Hours and Visits by Working Adults', 'argumentative-essay': 'Let Teenagers Sleep', 'literature-review': 'Evening Hours at Small Libraries', 'class-essay': 'The Keeper’s Log', 'thesis-or-dissertation': 'Keeping the Light On', 'lab-report': 'Water Temperature and Dissolving Time', 'research-proposal': 'Who Comes After Five?', 'lesson-plan': 'Opening Lines', 'personal-statement': 'Nine Days', 'annotated-bibliography': 'Evening Libraries: Annotated Bibliography',
};

// (Dec 27, L130: her first words in these are set as a heading, as the app now does when she types them)
const titled = (id, list) => { for (const [k, t] of Object.entries(list)) if (WORDS[id]?.[k] !== undefined) WORDS[id][k] = `# ${t}\n\n${WORDS[id][k]}`; };
if (WORDS.faq?.__names) { titled('faq', WORDS.faq.__names); delete WORDS.faq.__names; }
titled('linked-stories', { 'Story 1': 'The Freezer', 'Story 2': 'Route 9', 'Story 3': 'Before Five', 'Story 4': 'The Gate', 'Story 5': 'The Red Mitten' });
titled('memoir-in-essays', { 'Essay 1': 'Keys', 'Essay 2': 'Peaches', 'Essay 3': 'The Radio', 'Essay 4': 'Plum Jam', 'Essay 5': 'What I Did Not Ask', 'Essay 6': 'A Blank Key' });
if (WORDS.resume?.['Name and Contact']) WORDS.resume['Name and Contact'] = `# ${WORDS.resume['Name and Contact']}`;
// (born under APA now: the literature-review title page, which she would fill)
if (WORDS['literature-review'] && !WORDS['literature-review']['Title Page']) WORDS['literature-review']['Title Page'] = '>< Evening Hours at Small Libraries\n\n>< Ada Marsh\n>< Millbrook College\n>< SOC 210\n>< Professor Vale\n>< March 3, 2027';

// (L130: the first lines each receiver looks for, typed where each new Section asks)
const first = (id, name, text) => { if (WORDS[id] && WORDS[id][name] === undefined) WORDS[id][name] = text; };
first('meeting-minutes', 'The Meeting', 'Millbrook Library Board, regular meeting\nMarch 3, 2027, 7:00 p.m., Elm Street Library\nLed by D. Ruiz. Minutes by P. Shah.');
first('newsletter', 'Name and Date', 'The Quay Street Letter, March 2027');
first('grant-application', 'The Request', 'Quay Street Reading Room asks for $4,000 for one school year.');
first('decision-memo', 'Header', 'To: The Board\nFrom: Sam Lind\nDate: March 3, 2027\nSubject: The delivery van');
first('profile', 'Headline', '# The Fence Mender of Quay Street');
first('explainer', 'Headline', '# Why Small Libraries Close at Five');
first('investigation', 'Headline', '# The Road That Was Plowed and Closed');
first('column', 'Headline', '# Keep One Evening Open');
first('cover-letter', 'Addresses', '14 Quay Street, Millbrook\nMarch 3, 2027\n\nHarbor Board\n2 Pier Road, Millbrook');
first('press-release', 'For Immediate Release', 'Millbrook, March 3, 2027');
first('recipe', 'Yield and Time', 'Serves 6. About 45 minutes.');
