# Dhafra Drops 💧

**Tatweer Hackathon 2026 · Track 1: Environment – "Protecting Al Dhafra's water and nature" · Al Dhafra Region, Abu Dhabi**

**Save a drop, catch a drop.** Helps Al Dhafra's farms pump less groundwater. Farms save water through weekly private feedback and a friendly league, and catch free water from their ACs for young palms. Every litre is measured.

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

**2. Drops device (catch a drop)**, the visible hardware proof:
- AC drain → simple filter → short pipe (gravity) → buried clay pot or drip line next to **offshoots and young palms**.
- No tank, no trucks, no spray, never for drinking.
- Every litre is logged.

## Evidence this kind of approach works
- Yearly letters comparing farms' groundwater use cut use by **4.05 %** across 3,000+ irrigators (Colorado and Kansas RCT) ([AJAE 2024](https://econpapers.repec.org/RePEc:wly:ajagec:v:106:y:2024:i:2:p:946-966)).
- Our 90-day pilot compares **report farms against comparison farms**. The dashboard shows that difference as the "pilot effect".

## Honest numbers on AC water (see `docs/research/`)
- AC condensate is a **supplement**, not a fix.
- Coastal Mirfa and Ruwais make far more than inland Liwa, where May–July air is dry.
- A large coastal mosque gives roughly **600 L/day** on average (estimate). A Liwa farmhouse gives about **23 L/day**.
- That's why the League carries the impact and the device carries the proof.

## Design (v0.2)
**"The aquifer as a ledger": an almanac of water.**
- **Cross-section:** Liwa dune sand, clay and aquifer, with a water table that rises when farms pump less.
- **Pages:** editorial report pages (Newsreader + IBM Plex, including Arabic).
- **Drawn elements:** a khoos-plait photo streak, a condensate jar with a moving wave (a drop falls while it's empty), and a young palm in a buried clay pot.

**Honest proof:**
- The overview shows report farms and comparison farms side by side.
- Readings without a photo are marked unverified.
- Message previews are labelled "draft · not sent".
- Readings with an extra digit or that go backwards are caught before a report reaches the owner.

**Public league link for owners:** `/l?f=<farm id>` is in Arabic, has no operator menu, no names and no readings, and says "your farm is 3rd of 12".

## What's in this MVP (v0.1)
| Feature | Status |
|---|---|
| Farm sign-up with consent, worker language, pilot group | ✅ |
| Weekly meter readings (+ photo) → baseline → % change | ✅ |
| Ready-to-send owner messages (EN + AR) + worker tip (EN, AR; Urdu/Hindi drafts) → WhatsApp | ✅ |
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
