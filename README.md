# Dhafra Drops 💧

**Tatweer Hackathon 2026 · Track 1: Environment – "Protecting Al Dhafra's water and nature" · Al Dhafra Region, Abu Dhabi**

**Save a drop, catch a drop.** Helps Al Dhafra's farms pump less groundwater. Farms save water through weekly private feedback and a friendly league, and catch free water at the mosque (wudu water, plus AC drip) for young palms and Ghaf trees. Every litre is measured.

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

1. Call, then send the link `/partners?lang=ar` (one page: what it is, free, what you commit to, how to stop, privacy).
2. They tap **Join**: `/join → farm, mosque/AC water host or nursery`. Three short questions and one consent tick.
3. The last button opens WhatsApp with a ready bilingual message (their answers + a one-line non-binding agreement) addressed to the builder. That sent message is the partnership proof.
4. The farm role never asks for a farm name or phone number.

Set the WhatsApp number in `.env.local` (see `.env.example`). Without it, the join page shows the message with a **Copy** button instead.

## What we protect, and what threatens it
- **We protect** Al Dhafra's groundwater and soil.
- **The threat** is over-pumping and salt build-up.
- Groundwater meets about **71 %** of Abu Dhabi's water needs, and about **97 %** of reserves are saline ([Gulf Today, citing EAD](https://www.gulftoday.ae/news/2025/08/05/groundwater-meets-71-per-cent-of-abu-dhabis-total-water-needs)).
- Al Dhafra has **7,686 working farms** and **13,314 working wells** ([SCAD Agriculture Statistics 2019](https://scad.gov.ae/documents/20122/2310653/Agriculture%2520Statistics_2019_Annual_Yearly_en.pdf/404832c3-1ca0-4d8b-04fc-2ede02c549c7)).

## How it works
**1. Farm Water League (save a drop)**, where the big impact is:
- Farms send one water-meter photo a week on WhatsApp.
- After a 3-week **baseline**, each farm is compared **with its own usual use**.
- The **owner** gets a private weekly report in English or Arabic. The **worker** gets one tip in their own language.
- Opt-in farms appear in an anonymous **league ranked by % saved**. A monthly palm-health photo makes sure nobody "saves" by letting palms suffer.
- Bonus points for fixing leaks, covering open tanks, and connecting a Drops device.

**2. Free water at the mosque (catch a drop)**, the visible hardware proof (`/mosque`):
- **Wudu (ablution) water** from the mosque's wudu-area drain, **plus AC drip** on the same line → settling box → simple filter → underground pipe → buried clay pot (yihlah) next to **young palms and Ghaf trees** in a bed lower than the drain (or a small pump).
- Measured ~3–7 L per wudu; one busy mosque produced 1,500–2,000 L/day in Riyadh, about 30 times one AC unit (see `docs/research/wudu-water.md`).
- No chemicals, no spray, water stays underground, never for drinking. Mosque pilots only with Awqaf approval.
- Every litre is logged.

## Evidence this kind of approach works
- Yearly letters comparing farms' groundwater use cut use by **4.05 %** across 3,000+ irrigators (Colorado and Kansas RCT) ([AJAE 2024](https://econpapers.repec.org/RePEc:wly:ajagec:v:106:y:2024:i:2:p:946-966)).
- Our 90-day pilot compares **report farms against comparison farms**. The dashboard shows that difference as the "pilot effect".

## Honest numbers on mosque and AC water (see `docs/research/`)
- Wudu water is the main source; AC condensate is a small **bonus**, not a fix.
- Coastal Mirfa and Ruwais make far more than inland Liwa, where May–July air is dry.
- A large coastal mosque gives roughly **600 L/day** on average (estimate). A Liwa farmhouse gives about **23 L/day**.
- That's why the League carries the impact and the device carries the proof.

## Design (v0.4): clear first, then beautiful
Rebuilt after user feedback: "I don't understand anything that's happening."

**Structure:** anyone who opens the site understands it in seconds, without explanation.

| Page | Who it's for | What it shows |
|---|---|---|
| `/` | Judges and visitors | What it is (date farms saving water), 3 steps in pictures, the actual weekly card, and the saved total in tankers |
| `/l?f=<farm>` | Farm owners (opened from WhatsApp) | Their own card first, then how farms are doing, in groups, with no names |
| `/how` | Judges | Why we can say the reports (not the weather) cut water use, in plain words, with honest limits |
| `/team` … | The operator | A weekly to-do (farms that owe a photo, cards ready to send), farms, league, AC water, tips |

**Look ("Majlis Stamp", sibling of Dhafra Pass):**
- **Colours:** night indigo, saffron for the number, turquoise for water saved, madder for "more than usual", and Al Sadu bands.
- **The card:** the weekly card is a wax "week seal".
- **Fonts:** Rakkas and Alexandria (Arabic + Latin).
- **What's gone:** no beige, no grid paper, no survey jargon.

## What's in this MVP (v0.1)
| Feature | Status |
|---|---|
| Farm sign-up with consent, worker language, pilot group | ✅ |
| Weekly meter readings (+ photo) → baseline → % change | ✅ |
| Ready-to-send owner messages (EN + AR) + worker tip (EN, AR) → WhatsApp | ✅ |
| Anonymous league ranked by % saved (EN/AR) | ✅ |
| Bonus actions with photo evidence and approval → points | ✅ |
| Monthly palm-health photos | ✅ |
| Drops device: daily litres log + chart (bucket + jug method) | ✅ |
| Dashboard incl. pilot effect (report vs comparison farms) | ✅ |
| Real database (Supabase), hosting, automatic WhatsApp | ⏳ next. Data currently lives in the browser (localStorage) |

**Demo data:** Farm 01 and Farm 02 are made up to show how reports work. Remove them on the Farms page before collecting real proof. The home prototype device starts empty: **only real measurements go in.**

## Run it
```bash
npm install
npm run dev      # http://localhost:3000
```

## Tech
Next.js 15 · React 19 · TypeScript · Tailwind CSS. The water maths is in `src/lib/calc.ts` and the tips and messages are in `src/lib/tips.ts`.

## Repo layout
```
src/app/          pages (dashboard, farms, league, drops, tips)
src/lib/          data model, water maths, tips/messages
docs/research/    data check of the AC-water idea (climate, maps, costs, sources) + model scripts
hardware/         device design, photos, plumbing sketch
data/             anonymised proof data (CSV)
pitch/            deck + demo video script
partnership/      letters/emails from Al Dhafra partners
```

## Privacy and safety
- Farm data is personal data: it's collected with consent, kept private by default, and the league is anonymous and opt-in.
- Condensate is used for irrigation only. It's delivered underground, with no standing water.

## AI tools used
- Claude (Anthropic): code, research, data analysis, writing.
