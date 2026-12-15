# Dhafra Drops 💧

**Tatweer Hackathon 2026 · Track 1: Environment – "Protecting Al Dhafra's water and nature" · Al Dhafra Region, Abu Dhabi**

**Every wudu waters a tree.** Wudu (ablution) water goes down the drain five times a day. In Al Dhafra it can water young palms and Ghaf trees around the mosque instead, with each side of the mosque taking its turn, and the farm next door too. Every litre is measured.

## Submission checklist

| Required | Where |
|---|---|
| Working MVP (code) | this repo · run it below · live link: _add after Vercel deploy_ |
| Demo video (≤ 3 min) | [`video/`](video/) |
| Pitch deck (≤ 8 slides) | [`pitch/`](pitch/) |
| What already exists, and how we differ | [`docs/EXISTING_SOLUTIONS.md`](docs/EXISTING_SOLUTIONS.md) |
| Proof of partnership (optional bonus) | [`partnership/`](partnership/) |
| Proof it works in real life | [`proof/`](proof/) |

## Onboarding a real partner (for cold calls)

1. Call, then send the link `/partners?lang=ar` (one page: what it is, the first step, Awqaf, cost, privacy, how to stop).
2. They tap **Join**: `/join → mosque, farm next to a mosque, or nursery`. A few short questions and one consent tick.
3. The last button opens WhatsApp with a ready bilingual message (their answers + a one-line non-binding agreement) addressed to the builder. That sent message is the partnership proof.
4. Nothing happens at any mosque before Awqaf (General Authority of Islamic Affairs and Endowments) approves.

Set the WhatsApp number in `.env.local` (see `.env.example`). Without it, the join page shows the message with a **Copy** button instead.

## The problem
- Groundwater meets about **71 %** of Abu Dhabi's water needs, and about **97 %** of reserves are saline ([Gulf Today, citing EAD](https://www.gulftoday.ae/news/2025/08/05/groundwater-meets-71-per-cent-of-abu-dhabis-total-water-needs)).
- Trees and farms in Al Dhafra are watered from wells or with costly desalinated water.
- Meanwhile wudu water, one of the cleanest kinds of greywater, goes down the drain: about **53 %** of a mosque's water in Abu Dhabi goes to wudu (RTI study of ~500 mosques, 2020).

## How it works
```
Wudu drain → trap box → valve → Side A / Side B / Side C / (farm next door)
                                    ↓
                 buried pipe with holes, in gravel, under each row of trees
```
1. **Wudu water** drains from the wudu-area floor. No toilet water. (AC drip can join the same pipe as a small bonus.)
2. **Trap box:** a mesh catches hair, sand and soap scum. The caretaker empties it once a week.
3. **A valve that takes turns.** Each side of the mosque is a row of young palms or Ghaf trees.
   - **No tech:** the caretaker turns the valve to the next side once a day. Each side gets a deep soak every 3–4 days. No electricity.
   - **Smart meter:** a small meter counts the litres and an electric valve sends the water to **whichever side has had the least today** (`src/lib/rotation.ts`). Equal share every day, every litre logged per side.
4. **Buried pipe with holes, in gravel**, under the trees: water reaches the roots, no puddles, no contact with people.
5. **The farm next door** can be one more side, if it is close (a few hundred metres), no road in between, and lower than the mosque (or a small pump).

Why turns: fairness between trees, soil dries between waterings (no waterlogging), less soap residue in one spot, and per-side numbers as proof.

## Honest numbers (see `docs/research/wudu-water.md`)
- **3–7 L per wudu** (measured in Saudi Arabia, Oman, Malaysia). The drawing uses 5 L.
- One busy Riyadh mosque: **1,500–2,000 L a day** of wudu water (measured, 2026) → about **29–39 young palms** at 51 L/day each (estimate).
- A **grown** date palm uses **130–190 L/day** at the summer peak ([ICBA guideline](https://iiqp.biosaline.org/sites/default/files/2023-11/date-palm-guideline.pdf)), so one busy mosque covers only **~7–15 grown palms**. For the farm next door it is a top-up for young palms, not a fix for the whole farm.
- One AC unit: ~56 L/day in humid Jeddah, less in inland Liwa. About 30 times less than a busy mosque's wudu water, so AC is only a bonus.
- No published Al Dhafra figure exists yet: the first step is a one-hour measurement at one mosque, with Awqaf's approval.

## Has it been done?
Yes: Oman (2006), Dubai's green mosque (~2014), Bahrain, Qatar Awqaf pilots (2025–26), Riyadh (2026). Most are costly systems at large mosques. New here: a low-tech version for small Al Dhafra mosques, sides that take turns (by hand or by meter), the farm next door as one more side, and every litre counted. See `docs/EXISTING_SOLUTIONS.md`.

## Pages
| Page | Who it's for | What it shows |
|---|---|---|
| `/` | Judges and visitors | The live drawing (no tech vs smart meter, wudu slider, farm toggle), the numbers, two ways to run it, why turns, the farm next door |
| `/mosque` | Anyone who wants the full story | Clean? Allowed? Done before? Honest limits, how it's built, sources |
| `/partners`, `/join` | Imams, caretakers, farms next to a mosque, nurseries | One-page explainer and a 2-minute join form ending in WhatsApp |
| `/drops` (team) | The operator | Log litres per day **and per side**, bucket tests, sites |

**Parked, not deleted:** the earlier Farm Water League (weekly meter photo → private card → anonymous league) still lives at `/l`, `/how`, `/team`, `/farms`, `/league`, `/tips`. It is no longer on the public story.

**Look ("Majlis Stamp", sibling of Dhafra Pass):** night indigo, saffron, turquoise for water, Al Sadu bands; fonts Rakkas and Alexandria (Arabic + Latin).

## Run it
```bash
npm install
npm run dev      # http://localhost:3000
```

## Tech
Next.js 15 · React 19 · TypeScript · Tailwind CSS · `motion`. The mosque numbers and the turn-taking rule are in `src/lib/rotation.ts`; the parked league maths is in `src/lib/calc.ts`.

## Repo layout
```
src/app/          pages (home, mosque, join, partners; team: drops = mosque water log; parked league pages)
src/lib/          data model, water maths, tips/messages
docs/research/    data check of the AC-water idea (climate, maps, costs, sources) + model scripts
hardware/         device design, photos, plumbing sketch
data/             anonymised proof data (CSV)
pitch/            deck + demo video script
partnership/      letters/emails from Al Dhafra partners
```

## Privacy and safety
- Partner details are collected only with consent, never published, and deleted on request. People are never photographed.
- Wudu water is used for irrigation only, never for drinking. It's delivered underground, with no standing water. No toilet water.

## AI tools used
- Claude (Anthropic): code, research, data analysis, writing.
