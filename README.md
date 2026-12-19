# Dhafra Drops 💧

**Tatweer Hackathon 2026 · Track 1: Environment – "Protecting Al Dhafra's water and nature" · Al Dhafra Region, Abu Dhabi**

**Every wudu waters a tree.** Wudu (ablution) water goes down the drain five times a day. In Al Dhafra it can water young palms and Ghaf trees around the mosque instead, with each side of the mosque taking its turn, and the farm next door too. Every litre is logged per side. (So far only one informal test: a worshipper caught one wudu in a bucket and watered a tree with it. The 1-hour measurement at a mosque needs Awqaf's approval.)

🌐 **Try it live: [dhafra-drops.vercel.app](https://dhafra-drops.vercel.app)** (works on a phone)

🎬 **[Watch the 1-minute story video](public/video/story-3d.mp4)** (story illustration; figures are examples). It plays at the top of the home page; the first clay version is one tap away there and in [`video/dhafra-drops-story.mp4`](video/dhafra-drops-story.mp4).

🎥 **Real test:** a worshipper made wudu with a bucket under the tap, recorded how much water was caught, and watered a tree with it. See the **Real test** tab on the home page (video sped up 2×, shared with his permission).

## Feedback from real people
- **2 worshippers** (Muslims who make wudu daily): I asked what they thought and how much water they usually use per wudu. Both said watering the trees next to the mosque with wudu water is a smart idea, and that they would love to see more nature next to mosques.
- **Real test:** one of them made wudu with a bucket under the tap, recorded how much water was caught, and watered a tree with it (the Real test video above; no sound, shared with his permission).

## Submission checklist

| Required | Where |
|---|---|
| Working MVP (code) | this repo · run it below · live link: [dhafra-drops.vercel.app](https://dhafra-drops.vercel.app) |
| Demo video (≤ 3 min) | [`public/video/story-3d.mp4`](public/video/story-3d.mp4) · clay version: [`video/dhafra-drops-story.mp4`](video/dhafra-drops-story.mp4) · real bucket test: [`public/video/bucket-test.mp4`](public/video/bucket-test.mp4) |
| What already exists, and how it differs | [`docs/EXISTING_SOLUTIONS.md`](docs/EXISTING_SOLUTIONS.md) |
| Proof of partnership (optional bonus) | [`partnership/`](partnership/) |
| Proof it works in real life | [`proof/`](proof/) |

## Onboarding a real partner (for cold calls)

1. Call, then send the link `/partners?lang=ar` (one page: what it is, the first step, Awqaf, cost, privacy, how to stop).
2. They tap **Join**: `/join → mosque, farm next to a mosque, or nursery`. A few short questions and one consent tick.
3. The last button opens WhatsApp with a ready bilingual message (their answers + a one-line non-binding agreement) addressed to the builder. That sent message is the partnership proof.
4. Nothing happens at any mosque before Awqaf (General Authority of Islamic Affairs, Endowments and Zakat) approves.

Set the WhatsApp number in `.env.local` (see `.env.example`). Without it, the join page shows the message with a **Copy** button instead.

## The problem
- Groundwater is about **60 %** of the water used in Abu Dhabi emirate, and only **3 %** of its reserves are fresh (79 % highly saline, 18 % brackish). Farms and forests use **96 %** of it ([EAD, 2021](https://www.ead.gov.ae/en/Media-Centre/News/022021-Groundwater-Feature)).
- The emirate has about **1,900 public mosques**. An estimated **~53 %** of a mosque's water goes to wudu (up to 70 % in large ones), and it all goes to the sewer ([RTI International, 498 mosques, 2020](https://www.rti.org/rti-press-publication/water-use-mosques)).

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
- **3–7 L per wudu**, measured in about 40 Saudi mosques, plus Oman and Malaysia. The drawing uses 5 L.
- One busy Riyadh mosque: about **1,300–2,000 L a day** of wudu water (median ~1,620). This is **modelled from operator counts**; the paper says the loop is unmetered ([Kotbi et al. 2026](https://www.mdpi.com/2071-1050/18/23/12048)).
- That is enough for about **25–38 young palms** at ~51 L/day each (field study, Qassim, 2005), or about **24–37 mature Ghaf trees in July** at ~53 L/day (measured at Madinat Zayed, [Al Yamani et al. 2018](https://ideas.repec.org/a/eee/agiwat/v203y2018icp105-114.html)).
- A **grown** date palm needs about **180 L/day** at the summer peak (ICBA / EAD study, [The National 2022](https://www.thenationalnews.com/uae/environment/2022/02/25/software-could-help-to-save-up-to-80-per-cent-of-water-used-on-uae-farms)), so one busy mosque covers only **~7–11 grown palms**. For the farm next door it is a top-up for young palms.
- One split AC in Jeddah: ~56 L/day as a yearly average (AlGhamdi et al. 2024; paywalled, not yet checked against the full text). About 30 times less than a busy mosque's wudu water, so AC is only a bonus.
- In a 2026 survey of **388 Riyadh residents**, about 90 % supported using wudu water for irrigation.
- No published figure exists for an Al Dhafra mosque. Step one is a one-hour measurement at one mosque, with Awqaf's approval.
- Not yet approved: on-site greywater reuse at a mosque needs written approval from Awqaf and Abu Dhabi's water regulator (DoE) before anything is built.
- In the demo, the smart meter is simulated in code and the litre log is saved in your own browser (localStorage).

## Has it been done?
Yes. Oman tested a low-cost unit for small and medium mosques (2006). In Abu Dhabi, a 2012 student team proposed it (Green Wudhu), and Masdar City's two new mosques (2024, 2026) were built with a treatment unit. Dubai's green mosque (2014), Bahrain (~2020), Qatar Awqaf pilots (from June 2025) and Riyadh (2026) use pumps and treatment. New here: a low-cost add-on for an existing small mosque, no chemicals, sides that take turns (by hand or by meter), the farm next door as one more side, and every litre counted per side. See `docs/EXISTING_SOLUTIONS.md`.

## Pages
| Page | Who it's for | What it shows |
|---|---|---|
| `/` | Everyone | One page with tabs on top: The idea (3D "lift the sand" scene, no tech vs smart meter, wudu slider and presets, farm toggle, young palm / Ghaf / grown palm units) · How it works · The numbers · Farm next door · Clean & allowed? · Join. `/mosque` and `/ac` redirect here |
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
