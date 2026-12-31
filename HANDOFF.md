# How horizon is built

> How horizon is built, and why.

## 0. What exists now

**Picking it up without the chat.** Everything needed is in this repository, except the secrets.
- Live: <https://horizon-climb.vercel.app>. A push to `main` puts it live through Vercel in about a minute. The secrets are in Vercel, under the names in `.env.example`.
- `npm run check` runs every test. GitHub only runs the types and the quick tests on a push, because the account has 2,000 free minutes a month for all its projects, so run it before each push. The screen tests (`ci`, about 25 minutes) and the simulated phone and watch (`watch apps`, about 20) run there only when asked for: `gh api -X POST repos/nathaliaop/horizon/actions/workflows/helper.yml/dispatches -f ref=main`. Ask for the second one after any change in `helper/`. Do not rebuild or edit `src/i18n` or `e2e` while the browser tests run.
- A new saved field goes in `domain/types.ts`. A change to old saves goes in `domain/save.ts`, with the next `edition` in `defaults.ts`.
- `docs/screenshots` come from the demo build (`npm run build:demo`), 390 × 844 at double size, only with the invented days. Nothing personal goes in this repository: no body numbers, brands of meds, names of doctors or email addresses.
- How the owner likes it: concrete words, one button at a time, no popup that adds nothing, nothing that opens by itself, no red and green for trends, and things shown and not explained.
- Still ahead: Google Play (`docs/google-play/README.md`), and the first run on a real phone and watch.

**Look.** The approved direction is **Mosaico**: paper cut-out tiles, a palette per screen, and quiet paper: every tile is the screen's own sheet, only its drawing brings other colours, and night, water and the weight slope keep theirs, Yeseva One for titles and big numbers, Mulish for text, list items and notices, light and dark. No brown, no waves.

**On a computer.** From 1080 px on (`state/wide.ts`), pages fill three columns. Its look is its own (`ui/desk.css`, chosen on Dec 30, 2026): a near-white page under a sky in the section's colour, thin borders and no shadows, with the mountains of `Ridge`. The phone keeps its coloured paper. No page has tabs: Train is a list of the week with what is picked beside it (`TrainDesk`), Body has everything on one page (`BodyDesk`: both methods, the blood test, the four sides of the photos, and the names under the chart choose its line), and Summit has its two screens one under the other. Today and Nutrition are compact so they fit a 1390 × 680 window (`fits`), and only the meals scroll. In Summit and History, `Page`'s `aside` (the month in History, the story in Summit) stays on the left. The maps lie two at a time (`TrailMaps`), with arrows once more than two are there. Today has the check-in whole and always open (`CheckInCard whole`); food and training were tried there and taken out, because their own pages are one click away. Nutrition keeps three columns whatever was logged: totals, meals, and the week (`WeekCard`, only there) over the micros. The four ways to add food stand in one line. From 1700 px on everything is drawn larger (`--zoom`), so a big monitor is filled too: divide `vw` and `dvh` by it. All of it is at the end of `theme.css`; phones are not touched by it.

**Stack.** Vite, React and strict TypeScript, no CSS framework and no state library. Local-first: everything lives on the device. On the web it can also have a login and a copy in the cloud, see **Login and cloud** below.

**Layers.** Each may only use the ones below it. `tests/boundaries.test.ts` guards the first and last lines.

| Folder | Job |
| --- | --- |
| `src/features/*` | One folder per tab. Never import each other |
| `src/app` | Shell and the table of screens |
| `src/state` | Store, router, theme, reminders |
| `src/ui` | Tiles, popups, icons, paper art |
| `src/ports` | Storage, AI meals, barcodes, backups, notifications |
| `src/domain` | Every rule, pure TypeScript with no browser |
| `src/widgets` | What more than one feature shows: `day/` (sleep, drinks, steps, weight, meds, care, check-in) and `food/` (meals and every way to add food). They read and write the day given by `useDay()` (`state/day.ts`): today, unless `OnDay` says otherwise |
| `src/i18n` | Portuguese and English. Used by every layer, uses none |

**Login and cloud.** Like nook: Supabase, Google first and an email link as the second way in. No passphrase.
- `api/` is the server, on Vercel: `save` (read and write), `ai` (OpenRouter, `OPENROUTER_MODEL` to change it), `backup` (weekly email by Resend; only the clock of Vercel can ask for it, with `CRON_SECRET`). Every address the app calls starts with `refuse()` in `api/_lib.ts`: the token is checked with Supabase, the address must be `ADMIN_EMAIL` and confirmed, passwords never count, and an empty `ADMIN_EMAIL` lets nobody in. `ADMIN_EMAIL` is also the only one who gets the backup.
- The table has row level security on and no policy, so the public key reads nothing. Only the server, with the secret key, gets in.
- The app stays local first. `state/cloud.ts` sends the save 4 s after a change and looks for news when opened. Each save names the version it knew; if another device was faster, `domain/merge.ts` joins the two against the last save both had. A device that never met the cloud lets the cloud win and only adds the days it lacks.
- Progress photos go to the private Supabase bucket `photos` (`api/photos.ts`, `state/photos.ts`), straight from the phone through signed links, because Vercel stops at 4.5 MB. A file is `shots/date_view_id`. Removing leaves a mark in `gone/id`, so a file that is merely missing goes up again instead of vanishing from the phone. Files over 50 MB (free plan) stay on the phone.
- The list of changes stays on the device. Signing out hides the days but does not erase them from the device.
- **Guests.** Without a login anyone has the whole app, kept only on their device (`horizon.guest.*`), apart from what the owner wrote on the same phone. `ports/space.ts` picks the place once, when the app opens (`OWNED`); going in or out reloads the app, so the two never touch. AI, cloud copy, watch, server reminders and the backup email are the owner's. When a session ends by itself the login shows first (`why: 'ended'`), so the owner never lands in an empty app by surprise.
- **What only the owner sees** is in the variable `OWNER_JSON` on Vercel, read by `api/_mine.ts`, and comes with `GET /api/save`: names for the people of the story, a care routine, a race and "Why do it this way". The device keeps a copy for when there is no internet and drops it on signing out. Never put any of it in `src/` or `public/`: anyone can read those (`tests/mine.test.ts` checks). Their goals, height and meds are only in their save. Guests start with the reference values of food labels, no meds, and height and goal empty (0). Workouts, running plan, race and saved meals are the same for everyone, by their choice.
- `CLOUD` (`ports/space.ts`) is false in the demo and in builds without the two public Supabase settings. `npm run build:login` makes the one that `e2e/login.spec.ts` uses, with a fake server.

**The climb is never stored.** `journeyOf()` in `src/domain/game/journey.ts` replays the daily logs and returns altitude, skills and trail. So an undone tap takes back exactly what it gave, and nothing can drift. To make something new count, add a deed in `deeds.ts`; to add a stop, a row in `trail.ts`.

**How it all connects**
- Everything done (not merely logged) is a deed, and a deed only gives points to one of eight skills. Height is `heightOf()` of all skill points ever earned, three metres a point, and comes from nothing else. A story roll that works is paid like a deed on the day it was played: half a step of the skill it used, a whole one when critical, nothing when it fails. `features/summit/About.tsx` explains all of it in the app. A check-in, steps and water below the goal give none.
- Skills grow d4 to d12 in five steps per die. A finished map goal is one step in its skill.
- Waking up with 4 hearts or more adds 10% to the Body skills, with all 3 flames 10% to the rest. Points are kept in tenths so this stays exact. A roll never changes the buff of its own day.
- A hard day (short sleep, Sleepy, High stress, Sore, Cramps, Sick) is a camp day: the guide only suggests restful things.
- Twelve maps, one a month (`game/trail.ts`): Patagonia, Atacama, Peru, Alps, Norway, Iceland, Japan, Nepal, New Zealand, Tanzania, Bahia, Minas. All five stops of a map move at once. Three stamps AND thirty days open the next. After Minas the world goes round again, each lap 10% longer, never asking for every day.
- Low sugar, early caffeine and calories are judged after midnight and paid in the morning recap.
- Nothing ever slides back, except when a tap is corrected.

**Languages.** English sentences are the keys. `t()` is for interface sentences and does not compile without a Portuguese line in `pt.ts`. `say()` is for names from the catalogue or the diary, listed in `pt-data.ts`. The save file always stores English names, so one diary reads in both languages. Use `num()` for numbers people read, and never inside an SVG path.

**Tests.** `tests/` holds the rules, with coverage limits. `e2e/` opens the finished builds in a browser, four times each (Portuguese and English, light and dark), and checks for: words in the wrong language, text that does not fit at 340, 390 and 1200 px, contrast and labels (axe), console errors, and every logging flow. CI runs all of it on each push.

**Colour.** One tab, one colour: Today violet, Nutrition green, Train orange (ember red at night), Body blue, all of Summit rose, Settings grey. On a coloured card, buttons and ticks use the card's own ink.

**Adding food.** Food is filed under a meal, but calories are only counted for the day: no totals by meal, and no rule asks for a number of meals. One window per way, one file each in `widgets/food`. Barcodes are read by `ports/scanner.ts`: live camera first, a photo where a page may not use the camera (Claude artifacts), native reader or `ports/ean.ts`.

**Night mode.** Tiles go deep and quiet (`palette.css`). Brighter day-like tiles were tried and turned down.

**Sleep** is logged on its own tile (`widgets/day/SleepTile.tsx`), with no window: it saves once both times make sense. While nothing is logged it shows the goal night, up at 08:00 and in bed the goal hours earlier. **Food** is added from one card at the top of Nutrition: meal first, then the way; the meal cards below are only the log.

**Summit.** Climb shows the mountain, the one next stop, and today's deeds. The world map sits on the same page. Real mountains to pass are in `game/landmarks.ts`.

**Running.** One card for the next run, one for the week, then the plan and the past runs. `Start run` opens a guided clock (`RunNow.tsx`): `state.live` holds the run, `guideFor` in `src/domain/guided.ts` builds the steps from the plan week, speeds come from the treadmill intervals. It buzzes at each change, keeps the screen on, survives a reload, and Finish opens the log already filled in. A run left from an earlier day is dropped.

**Logged food.** Tap a food to change the grams or take it out. No × on the rows.

**History** (`features/history`, the clock in the top bar) shows a month, after nook's journal: an icon on a day is a goal reached (sleep, calories, protein, training, water, steps, always in the same place, each by the targets that day had; `reachedOf` in `domain/past.ts`), the tile is deeper the more there are, and beside the date a flag marks a climb event and a scale an assessment or blood test. The i above the calendar explains them (`IconsPopup.tsx`). The menu swaps the icons for how much water, steps, caffeine or sugar each day had. The day picked is below: its goals with their numbers (`Goals.tsx`) and its log (`Log.tsx`), to read, today first; Edit swaps it for the same tiles and lists as on its own day, all inside `OnDay`, so everything can be put right. A workout ticked there starts no clock (`tickExercises`), and cardio fills the plan when it was long enough (`logPast`).
**Photos of meals.** `DayLog.plates` holds which photo belongs to which meal; the picture is a `Shot` with the view `meal`, about 1100 px, in `ports/photos.ts` and in the bucket with the others. An AI Meal photo stays with its meal. When the AI cannot be reached, the same Add button puts the photo and its text in the meal to wait (`look: 'wait'`, a small clock on the picture), and `state/plates.ts` shows it to the AI after the next sync, or on `online` in the demo. The foods get ids from the photo, so two devices write them once.
**Session clock.** Start, then Finish. A finished session offers Resume and a pen to fix the time.

**Body.** Assessments come in by PDF or screenshots; the form opens after the upload, to check the numbers. Fat is always on the left, lean on the right. A change is shown with its sign (−1.0 kg), never in green or red. Tapping a fold or a scale number says what it is, with the spot on a body (`ReadingPopup`).

**Check-in.** Three answers earn the tick; on the next visit the card is one line with the answers, and a tap opens it.

**Section menus** (Strength/Stability/Cardio, Climb/Sheet) sit right under the title, through `Page tabs`. The Almanac is gone: its Patterns are one card at the bottom of Body, a sentence per clear link, gone when nothing is clear (`domain/patterns.ts`, `features/body/Patterns.tsx`).

**How to do each exercise.** `domain/catalog/howto.ts` holds muscles, cues, the usual mistake and the parts to adjust; `ui/art/moves.tsx` draws each movement from the joints of two positions. Their video link and machine numbers live in `state.gym`. The Machine tab holds only their numbers; every tip is under How to. Stability moves with movement loop between steps (`STEPS` in `ui/art/people.tsx`); held ones stay still.

**Stability and stretches.** The moves are every morning, the stretches right after lifting: Monday, Tuesday, Thursday and Friday (`LIFT_DAYS`).

**Rest.** The countdown sits in the footer of the exercise popup and above the menu on every page. The last set of a card opens the next card with the rest running.

**Meds** are listed only on the days they are for.

**Food data.** 591 foods from TACO (UNICAMP), per 100 g. The USDA rows were checked against SR Legacy (April 2018, public download on fdc.nal.usda.gov). Brigadeiro and vegetable soup are not in it as we eat them, so they are marked `Estimate`. TACO has no sugar column: added sugar of sweets is our own estimate (`~` in `taco.ts`), shown with "approx." Caffeine stops at 400 mg a day.

**Latest decisions (newest first).**
- Meds: weekdays are picked one by one (`Med.days`), the elixir and the skill come from the name (`brewOf`), and a tap on a med in Settings opens it to change or remove.
- Water reminders at 10, 12, 14, 16, 18 and 20 h, only when behind (`waterPace`).
- Two short routines on the Stability page (`Morning` / `Stretches`). Every morning: two Outlive moves, about 5 min (`movesFor`, each back every three days). Every 24 mornings done add one, up to four, about 10 min (`morningPlan`); missed ones only delay it. After lifting: the six stretches, about 12 min. No warm-up block. Two moves make a mobility day and four stretches a stretch day, counted apart. Well-being on Today opens the morning moves.
- Race: `weekOf` bends the plan. Last 18 km three weeks before, then 11.5 km, 7.5 km and race week. With the plan finished early, Sundays go between 10 and 18 km.
- Vitality is hearts, 0 to 5: one for each of the last seven finished days at the step goal, less one for each roll that failed in the last seven days. Sick days are skipped and older ones take their place. Before three finished days there are 3. Nothing is stored: both are read from the days and the story picks (`readiness.ts`).
- Determination is flames, 0 to 3, starting with 1. One comes for getting back up after a bad day (fewer than 2 of the day's goals met, then a day with 3) or for a Monday-to-Sunday week at least as good as the one before, never more than one in seven days. The goals are water, protein, every med due, both skincare, the morning Outlive moves and lifting; logging alone earns nothing. After a failed roll one flame rolls the white die again, once, on the same day, the new number stays and is never critical. A simulation put the chance of an event working at about 60% without flames and 75% with them for someone at the step goal on half the days, against about 45 to 55% for three days in ten and 70 to 87% for eight in ten.
- The Stability screen shows one move at a time, with the timer and a single button; the last set brings the next move.
- Nutrition tiles show what is left (or over) for calories, protein, carbs and fat. Added sugar is a limit, so it shows what was eaten.
- Calories are a fixed number typed in Settings. It never moves by itself: a version that followed the training was tried and dropped. The pace the user wants (`profile.paceKg`) gives the planned date in the goal popup, next to the real pace of the last four weeks.
- Micros (`domain/micros.ts`): fibre, calcium and iron as an average of the seven days before today, last card of Nutrition. Entries keep only macros, so the numbers are looked up by food name; barcode and AI foods carry their own per 100 g in `micros`. TACO rows have them as the last three columns. The numbers of the everyday USDA foods were typed from memory of the USDA table and only tuna, milk and dark chocolate were checked against it.
- **Keeping the weight** (`domain/keep.ts`, `KeepCard.tsx`): is offered on Body once the 7-day average reaches the goal (`profile.keep`), and never starts by itself. While its card has a button (`keepAsk`), Body wears an orange dot in the bottom bar, which goes away with the answer. A goal set under the weight of now ends it (`newGoal`). There is no switch in Settings. The range is the goal ± 2 kg. Calories never move by themselves: while the weight still falls a tap adds 100 kcal (as carbs), then it waits two weeks before the next look. Over the range one tap goes back to losing, with the calories from before. Training stays the same on purpose: the user may want to build muscle, so four lifting days remain.
- **Backup email** (`api/_mail.ts`): counts only, never a number about the body. The subject begins with `horizon, backup` and must stay so, because a mailbox filter uses it.
- Body has three tabs: Trends, Blood tests (`Blood.tsx`) and Photos. Photos (front, left, right, back; `side` in a file name means left, the only side at first; no videos, by request) live in IndexedDB through `ports/photos.ts`, never in the save, the history or the backup email; with a login a copy is in the cloud; erasing everything removes them in both places. Picked photos are first shown with their day and view, and nothing is kept before Save. Dates are picked in the app's own calendar (`ui/DateField.tsx`, a popup over whatever is open), never the phone's. The Composition card opens any earlier assessment by its date. Reports are read by `ports/reports.ts`: 40 pages at most, a long PDF in parts (pages without a date take the newest date of their PDF), 8 a question, 3 questions at a time, and a file that fails is named without losing the others; nothing on the form is ever invented. `profile.birth` (Settings > Body) gives the age for skinfolds and heart rate (`ageOn`). The Composition bar splits lean in muscle and the rest when BIA gives the muscle, and one sentence (`shiftOf`) says what changed since the assessment before, of the same method; under half a kilo counts as the same. Fat and lean goals are worked out (`bodyGoal`): the weight goal, with a quarter of the weight lost since the first assessment of that method being lean. Blood tests are read, edited, removed (with Undo) and compared the same way (`readBloods`, `bloodShift`: each result has its own size of change that counts as the same). `domain/blood.ts` lists every result kept, its unit, the other units it converts from and what is believable; anything else on the report is named and left out. Blood tests are `state.bloods`, one per date.
- Weekly backup by email, like Nook: `api/backup.ts`. Vercel calls it every day at 9:00 UTC, which also keeps a free Supabase project awake, and it mails on Sundays, only when the save is newer than the one in the last email that got out (`mailed_version`), so the emails stop by themselves when the user stops using the app. Supabase was picked over Vercel Blob.
- Daily copies: the same daily call copies the save into `horizon_copies` (`api/_copies.ts`) when its version is not the one of the newest copy, and drops copies older than 14 days. A save nobody touches is copied again when its copy expires, so there is always one. Settings, Your data, Restore opens one window with a file button and the copies, each with how much is in it (`counts`); from there one can be saved as a file (`GET /api/copies?id=`) or gone back to (`POST`): the app syncs first, the server copies the save as it stands, and the old state is then saved like any other change, as a new version. The history on the device and the photos are left alone.
- When reading, copying or the weekly email fails, `api/backup.ts` sends an email the same day (`alarmOf`). Its subject must not have `horizon` next to `backup`, or the mailbox filter files it away.
- Story rolls follow Ordem Paranormal II: attribute die + skill die, 7 or more. The white die is the hearts (d4 with one or none, d12 with five), the yellow one is what months built. Two equal numbers from 6 up are critical. Help steps a die up instead of adding a number. A failed roll costs a heart for a week and never a metre.
- The cast has invented names, in English with a Portuguese one in `pt-data.ts` and `pt-story.ts`: Jack (Lucas), Tom (Marcos), Emma (Júlia), Anna (Ana), Ryan (João), Daniel (Bruno). The owner can read other names, see `api/_mine.ts`.
- Height: `DidYouKnow.tsx` under the map names the last real height passed and says one true thing about it (`landmarks.ts`). No metre counts elsewhere, no popup.
- Added sugar, if the estimates should become exact: TBCA (USP) has the column. Its notice bans copying the table but allows using the information if cited. Its data address refuses programs ("Acesso automatizado não permitido", checked on 28/12/2026), so do not fetch it: a person has to look the sweet foods up. Until 21/01/2027 the site is also being rebuilt.
- Weight card: progress to the goal is a slope up to the flag (`features/body/Slope.tsx`), not a bar.
- Trend: single graphs always show the goal, dashed, in the line's colour. All shows goals as numbers below, no extra lines.
- Steps tile on Today, typed by hand. Goal 8,000 a day as a weekly average, up to 16 m and Vigor.
- Patterns have no icons. Strength has no "finish with" cards.
- Watch: only a tappable mockup so far (its own artifact). Training shows one button: Set done, then Finish after the last set.
- Stairs: hard is 4 km/h and easy 2.5.
- Short lists use `ui/Menu.tsx`, never the phone's own picker. AI meals are always on. Settings is teal.
- Water is 30 ml per kilo, 2 to 3 litres, set again at each weigh-in; 2,000 until the first one. Picking a number by hand turns that off (`domain/water.ts`, `waterByWeight`).
- Steps start at 3,000 and rise 1,000 after two finished weeks whose average reached the goal, until 8,000. They never go down by themselves (`domain/steps.ts`, `stepsRise`).
- Summit: the goal the user touches is written on the map itself, so there is no card below it.
- Rest between sets: 1:30 on Monday and Thursday, 3:00 on Tuesday and Friday (`restOn`).
- Settings: plain rows in groups, label left and control right. Language and data first.
- Every change is logged with its time (`domain/changes.ts`, `ports/history.ts`, IndexedDB, no limit) and goes in the backup. Nothing on screen shows it. Days were never deleted; only views stop at a range.
- Nutrition: the plus of a meal opens the four ways to add. No meal tabs, no totals per meal.
- Summit: each region is a folded paper map (`TrailMap.tsx`, stickers in `ui/art/stickers.tsx`), tabs and a swipe change maps. No altitude in the header.
- Games: the user says what the user played (`catalog/games.ts`), and that decides how hard it was. Only the rope asks.
- Strength ends with two links, Cardio and Stretches. Each stretch is ticked by itself on its page, there is no button for all of them.
- Trend: weight, fat, lean and BMI together, each keeping its colour alone; range is a small list by the legend. Changes keep neutral text with a sign, no red or green.
- A whole year is simulated in `tests/year.test.ts`: a map a month, an event a week, skills that reach their last die only in the second half, a mountain (or a satellite) left to pass, and a save file under half a megabyte.

**The story game.** The user plays herself (`game/hero.ts`: look, keepsake, one skill that adds +1). Events are data in `game/chapter1.ts`, rules in `game/story.ts`, people in `game/cast.ts`, drawings in `ui/art/story.tsx` and `ui/art/climbers.tsx`. Choices and dice are stored in `state.story`, because dice cannot be replayed; closeness is computed from them. The card sits under the map and never opens by itself.
- One event a week, after 5 active days; a quiet week only delays it. Events the user does not play wait and pile up, and are played one after the other. A flag on the Summit tab's peak says a new one opened; opening Summit takes it down until the next one opens. The demo has a Next event button.
- A failed roll takes a worse turn, and makes the next skill die one size bigger, once. Events need 7 to 10, later ones more.
- Every event has an `echo` line for each way the one before could end (a test checks it).
- Built: all 13 events of Patagonia. 1 to 3 in `game/chapter1.ts`, 4 to 13 in `game/chapter1-end.ts`: the cat (Soup), Emma, Anna, Ryan, the storm, the sealed door, Daniel, the last ridge, the last night (the player picks who to sit with, romance lives there) and the top. Daniel hands over the lamp or a new map, which opens chapter 2. A mate appears in Companions after the event in `Mate.from`. Every two steps closer fill one mark.
- Chapters 2 to 4 (`game/chapter2.ts` to `chapter4.ts`, 13 events each, Portuguese in `i18n/pt-story.ts`): the Alps and the lake that went dark, Japan and who made the lamps, home in Minas, ending with 18 km around the lagoon. `love` lines on some events depend on who the user sat with on the last quiet night. New people: Inês, Teo, Marta, Ume, Dalva. Drawings in `ui/art/story-far.tsx`, shared pieces in `ui/art/story-parts.tsx`.
- After event 52 the story says The end. The maps and the skills go on.
- Cast: Anna (guide) and Emma (rival) are she; Jack, Tom, Ryan (radio) and Daniel (went missing) are he. Nothing is off limits, and romance is welcome. Moods alternate: cosy at huts, mystery on the trail, darker in storms. Tomb Raider flavour, no shooting. Faces are placeholders until the user describes them.

**Summit is one page.** Story first, played on its own card with no popup (`Story.tsx`; the ending stays until the next event), then the region's trail with its five goals, then the "Did you know?" card. Pocket and talent are picked once (`setHero` keeps them); only the look changes. Peaks, camps and their bonus metres are gone: the user dropped them.

**Reports.** `Assessment.more` keeps every other number a report prints (`READINGS`: folds, body water, visceral fat, girths…), shown under Composition with the change since the last one.

**The phone's top bar** takes the paper colour of the page (`usePhoneBar` in `state/theme.ts`). The bottom one of an installed app comes from `theme_color` in the manifest, fixed at install and shared with the opening screen, so it stays purple.

**Skill icons** (`SKILL_ICON` in `ui/icons.tsx`) show the skill, not the habit that raises it.

**Body trend.** Measure and range on top, then the chart, then its legend: the day being read (`.reading`), each line's name, change and value. A touched day stays until "Latest". Arrows for change, colour only tells lines apart.

**All cardio is in the plan**: there is no "log other cardio" (asked for twice). Slots Mon, Tue, Thu, Fri (the long one on Sunday from week 13), play on Saturday.

**Lifting days end** with that day's planned run (`plannedOn`), then stretching: a tick on Strength (`session.stretch`) on trainer days, the Stability page on Tuesday and Friday. A forgotten session clock is put right with the pen button (`lastSetMs` remembers the last set).

**Cameras.** Barcode and AI Meal open the live camera by themselves (`ports/scanner.ts`). The barcode photo button only shows where there is no camera; AI Meal always has the gallery.

**The race.** 18 km (only for the owner: its name and the map stop come from `api/_mine.ts`; guests read "Your race" and "Lagoa Santa"), on top of Cardio (`domain/race.ts`). Expected on the first Sunday of December until the user enters the real date. Built: the last weeks bend to fit whatever week the plan is in (`raceStage`, `weekOf` in `domain/run.ts`): after the 18 km Sundays rise and fall, then two easier weeks and race week.

**Blood test.** The card is an overview: whatever is outside the range of the laboratory in a box of its own on top (`bloodOutside`), a tile for each group (`bloodGroups`; a tap opens its results), what moved since the last test, and the main results (`bloodMain`, seven fixed ones less those already in the box). There is no list of everything, it was too long. A tap on a result says what it is (`bloodAbout.ts`, one text for each of the 54), with its number, the one before and the range. Ranges are never ours: they are read from the same report (`ranges` in the test) and only count for that test, so a test without them shows none. Outside is said in words, without red or green and without advice. Results come from the file; there is no list to add others by hand (removed by request), only the three that are always on the form.

**Not wanted.** A button to download all photos: asked and answered, do not offer it again.

**Stability sets.** Each move has two sets, ticked one by one (`day.moves`). `day.mobility` keeps the moves with both done, and those are what the climb counts.

**No popup that only repeats the page.** Open one when it adds information or takes an entry.

**Scale.** The weight comes in by itself through the phone app, see below.

**Taking back.** No undo bars. Water and caffeine have a minus on their tile, food and cardio are removed where they are listed. A progress photo that was removed can come back with Undo, on the same page, until that page is left. **Workout of the day** follows the weekday (`splitFor`: Mon and Thu upper, Tue and Fri lower); a pick by hand holds until midnight (`splitOn`). **Zone 2** is the name everywhere, never "easy cardio". Buffs only tell a state (`Tile asleep`). The demo has "Start today over" in Settings.

**Cardio.** One plan of 36 weeks in `domain/catalog/running.ts`: 12 to a first 5K, then only Sunday grows, up to 18 km. Cardio comes after lifting: runs on Monday, Tuesday and Friday, the hard day on Thursday, Wednesday is rest. From week 13 the third run is the long one and moves to Sunday (`slotsFor`). The plan decides everything; a run only asks Treadmill or Street. Thursday alternates by plan week: stairs on odd weeks, bike on even ones (`runOn`), The stairs of the user's gym read km/h, the bike a level. Jog and walk are one pair for every run; stairs and bike have their own (`speedsOn`, `setSpeeds`). On the stairs the fast 4 km/h is the user's own number (hard: five minutes at a stretch so far); only the easy 2.5 is a guess. Saturday is a play card (Ring Fit, Beat Saber, Wii Sports, rope): it is never late and does not count towards the four.

**Body reports.** `ports/reports.ts` reads PDFs (`ports/pdf.ts`, loaded on demand) and screenshots with Claude, checks every number, and the assessment goes on the day printed in the report. One Trend card holds every body number: the All view draws weight, fat and lean as kilos gained or lost, the others show one measure each.

**Every tile answers.** A tile opens its detail (`ui/Detail.tsx`). If it already holds buttons, give it a `cover`, so its body answers too. `e2e/dead.spec.ts` taps everything on every screen and fails when nothing happens.

**Decided while building**
- Daily tabs use plain words, but a stamp, die or landmark opens a celebration. Settings can turn celebrations off.
- The check-in tags became optional body notes: Sore, Headache, Cramps, Bloated, Cravings, Sick.
- Cardio after lifting counts toward Zone 2.
- Two thirds of the planned sets make a session. Two Stability moves make a mobility session.
- The running plan moves on Monday after two walk/jogs, and otherwise waits.
- The weight route follows the best 7-day average, so a heavier week takes nothing away.

**Not there yet**
- The AI works behind the login (`api/ai.ts`) and inside a Claude artifact. In a build with neither, a meal falls back to the food table.
- Food values are rounded reference values, good for a diary and not for medical use.

---

### The phone app (`helper/app`)

One app: the icon opens horizon, and the same app reads sleep and steps from the watch, and the weight from the scale. **Workouts are not read, by request** (horizon times them, and every walk the watch notices would count as cardio): the app does not even ask for them. `api/watch.ts` and `domain/watch.ts` still understand them, so turning them on is three permissions and a read in `WatchReader.kt`. Built and tested here without a phone. On a simulated phone the signed app opened, handed the website to Chrome and showed the Health Connect screen, but had no internet to load the page. **It has never run on a real phone, and is not on Google Play yet**: [`docs/google-play/README.md`](docs/google-play/README.md) has every step, the texts and the answers for the forms.

- `OpenActivity` is the icon. It shows the website through the browser of the phone (a Trusted Web Activity), so screens update by themselves, and the login, the days and the photos are the ones the browser already has. Google login refuses to work inside a WebView, which is why it is not one. The address bar goes away because of `public/.well-known/assetlinks.json`, which has to hold the fingerprint of the key that signed the installed app.
- `DelegationService` makes the reminders come from horizon, with its own icon.
- `HealthActivity` opens from Settings, Watch, Connect, which makes a key and hands it over. It asks for the permissions and sends the last 29 days from Health Connect to `api/watch.ts`: sleep, steps and weight. After that `Regular` sends about every 15 minutes, and once more when horizon is opened. The key only opens `PUT /api/watch`, the table holds only its fingerprint, and a new key replaces the old one.
- `domain/watch.ts` decides what enters the diary. Anything typed wins. Of several weights in a day, the first one counts. Scale: Unique Health may write weight, body fat, body water, bone mass and resting burn to Health Connect (seen in its permissions, 29 Dec 2026). horizon reads only the weight; the rest, and muscle, still come from a report.
- **Update dot.** The app says its version (`PHONE` in `helper/app/build.gradle`) in the address it opens, `#phone=1`, and with the data it sends. When `PHONE_NEWS` in `src/domain/phone.ts` has something newer, the gear gets a dot (`#FF9130`, the orange of the sun; red means an event on Summit) and Settings gets a line on top that says what the update brings, with a button to Google Play. An old app goes on working. Without the Android app there is never a dot.
- The version is in the part after `#` because the service worker leaves addresses with `?` alone, and horizon would then not open without internet.
- Tests: `cd helper && ./gradlew :app:testDebugUnitTest`, in seconds, pictures in `helper/app/build/screens`. `SendTest`, with the real Health Connect, needs a simulated phone: `.github/workflows/helper.yml`.
- After a change to the manifest or the library, open the signed app (`:app:assembleRelease`) on a phone or a simulated one before it goes out. The quick tests missed a crash at every launch once: the library needs `ManageDataLauncherActivity` in the manifest.
- The user publishes. Nothing here uploads to Google Play.

### The app on the watch (`helper/watch`)

Five screens for a Wear OS watch, above each other: water, caffeine, weights, cardio and the meds of the day. Each has three rows at most: no titles, and what is needed for a moment (taking a tap back) borrows the place of something else instead of adding a row.

- **Weights** (`Rest.kt`, `Sets`): the next set of the day in the order of the plan, with its weight and reps. "Finish set" writes it down and starts the rest, which buzzes also with the screen dimmed. When a machine is taken, a tap on the name of the exercise leaves it for later: it comes back after the others. A set ticked on the phone moves the watch on too. A day without weights shows only the rest.
- **Cardio** (`Run.kt`): pause, skip, go on and finish are drawn signs (`Key`), so no language is too long for them. follows the session of the plan. One buzz to run, two to walk, three at the end. It runs as a foreground service of the type `health`, which Google Play asks about in a form; no sensor is read. What each part took goes to horizon, which works out minutes and, on the treadmill, the distance. Samsung Health bringing the same session keeps one entry (`joinWatch`).

- It talks to `api/wrist.ts` by itself and does not need the phone app. Settings, Watch, App on the watch shows a code of six digits (ten minutes, five tries), which it trades for a key. The table keeps only the fingerprint.
- A tap is saved on the watch first, with an id of its own, and sent when there is internet. The server keeps it in `horizon_said` until horizon opens, writes it down (`domain/ahead.ts`, `takeSaid`) and says so. The ids already heard are in the save (`heard`), so nothing counts twice.
- `state/ahead.ts` sends the coming 30 days after each save (sets and cardio for 28): what the watch shows, and the reminders.
- `ScreensTest` goes through the five screens in both languages without a watch or a simulator, in seconds: `cd helper && ./gradlew :watch:testDebugUnitTest`, pictures in `helper/watch/build/screens`. Run it first. `WristTest` needs the simulated watch on GitHub, and is the one that also proves sending, sleeping and the service of the cardio.
- It has the same name on Google Play as the phone app, so the phone takes the even version numbers and the watch the odd ones. What both share is in `helper/shared`.

### Reminders with horizon closed

The coming 30 days of reminders lie in `horizon_ahead`. A clock in the database (`pg_cron`, every minute) calls `api/remind.ts` only when one is due, with a secret that only the database knows. The server skips what is already done, also when it was tapped on the watch, and sends the rest as Web Push. The push keys make themselves on the first visit. After 30 days without opening horizon the reminders run out, and opening it brings them back.

### Popups

A popup opens only when the user taps for more, and only for something that is not already on the screen. Nothing opens one by itself: rewards and the morning summary are a banner that leaves on its own. A single obvious action happens on the tap.
