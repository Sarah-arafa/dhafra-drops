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

## Design (v0.3): "The Farm Plan"
Liwa from above, drawn like a surveyor's site plan. Rebuilt after the v0.2 "editorial almanac" look was judged generic.

**Where the look comes from:**
- **The plot shape:** Liwa resettlement farms (ENHG bulletins), a windbreak of Prosopis/Tamarix crowns, a grid of date palms and the well house (طوي).
- **Saved water:** shown as wet soil spreading around the palms.
- **Colours:** taken from the place: sabkha, dune sand, palm, windbreak. Water cyan is used only for water, and sarooj red only for "more than usual".
- **Fonts:** Archivo (condensed map labels), Readex Pro (Arabic and Latin) and Handjet (meter odometer digits).

**Design choices backed by research:**
- **Feedback with approval:** a word and a drawn face, never a frown (Schultz et al. 2007 on the boomerang effect).
- **Tangible units:** isotype tankers (1 tanker = 10,000 L) and thousands of litres instead of m³.
- **League in tiers, not ranks:** no last place and no names.
- **Proof against a comparison group:** a slope chart where the gap between report and comparison farms is the effect.
- **Weekly report as an image:** an Arabic-first image card (1080×1350 PNG) plus a short caption, since pictures with words work best for older readers.
- **Local wording:** تانكر, يحلة (the clay jar), and the reason that matters in Liwa: pumping less keeps the well water (ماي الطوي) from turning salty.

**Screens:**
- **Overview:** the site plan with a survey-zoom opening, dune contours, leader-line callouts and plots still to recruit.
- **Farm sheet:** odometer → wet soil → tankers drive in → approval, then the WhatsApp card.
- **League in tiers:** with a public Arabic link at `/l?f=<farm id>` that has no operator menu.
- **AC water:** a yihlah jar filling up.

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
