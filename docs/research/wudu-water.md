# Wudu (ablution) water at mosques: research note

Collected 15 Dec 2026 for Dhafra Drops Tool 2, "Free water at the mosque". Each figure is labelled with its source; items marked *unconfirmed* could not be verified in full text.

## How much water
- 3–7 L per person per wudu, about 40 Saudi mosques (Abu Rozaiza, cited in Applied Water Science review): https://link.springer.com/article/10.1007/s13201-016-0407-2
- Oman about 7 L (vs 0.6 L for the Sunnah method): https://qspace.qu.edu.qa/handle/10576/47109 · Malaysia about 5 L: https://ir.uitm.edu.my/103547/1/103547.pdf
- Riyadh Friday mosque: 5–8 L per wudu, 200–250 users on weekdays, 350–450 on Fridays, about 1.5–2.0 m³/day: https://www.mdpi.com/2071-1050/18/23/12048
- Abu Dhabi, about 498 mosques metered (RTI, 2020): wudu is 38.6% of water use at small mosques, 70.2% at large ones, 53.2% overall: https://www.rti.org/rti-press-publication/water-use-mosques
- No published figure for an individual Al Dhafra mosque: **our own measurement is the next step.**

## Quality and treatment
- Raw ablution water in Riyadh: pH 9.2, TSS 86 mg/L, BOD 55, COD 96, total coliforms >2,420 MPN/100 mL (MDPI link above).
- Oman: sand filtration plus chlorine tablets met Omani irrigation standards: https://mei.edu/publication/low-cost-methods-treat-greywater-case-study-oman/ (*search snippet; page refused fetch*)
- Described as one of the least polluted greywater streams (RTI). Design now uses a buried perforated pipe in a gravel trench (subsurface), not clay pots: simpler, covers a whole row. No study found on subsurface irrigation with ablution water specifically; the hygiene benefit of keeping water underground is reasoned, not proven.

## Acceptability
- Used wudu water is pure (tahir) in the majority view: https://www.islamweb.net/en/fatwa/89536/using-recycled-water
- Jordan Iftaa Board Resolution 217 (2015) allows irrigation with treated wastewater: https://aliftaa.jo/decision-en/446/DefaultEn.aspx
- Riyadh: about 90% of worshippers supported reuse for irrigation (MDPI link above).

## Rules and approval (open questions)
- Abu Dhabi mosques are delivered for the General Authority of Islamic Affairs and Endowments (Awqaf); their approval is the likely gate (process *unconfirmed*).
- DoE Recycled Water and Biosolids Regulations (2021) exist; whether they cover on-site greywater reuse is *unconfirmed*.

## Engineering notes
- Riyadh used a separate drain to a filter, then a tank and pump to drip lines; overflow to sewer. Authors recommend a gravity drain sloping to a plant room.
- Expect the wudu floor drain to sit at or below floor level: plant trees in a lower bed, or add a sump and small pump.
- Sizing guide from Riyadh: 0.42–0.67 trees per daily user; filter ran 12–18 months without maintenance (so plan a monthly clean).

## Turn-taking between sides (Dec 2026 design)
- Each side of the mosque is a row of trees (a "zone"); the farm next door can be one more zone.
- No tech: valve turned by the caretaker once a day → each zone gets a whole day's water every N days.
- Smart: a water meter counts litres; an electric valve sends the next batch to the zone with the fewest litres today (ties in order A, B, C, farm). Code: `src/lib/rotation.ts`.
- Reasons: fairness, soil drying between waterings, spreading soap residue, per-zone measurement.

## Grown vs young palms (for the farm next door)
- Young date palm: ~51 L/day (Al-Humaid & Kassem 2005).
- Grown date palm, summer peak: ~180 L/day per tree (ICBA / EAD study, The National 2022). Farmers often apply ~300 L/day, more than the need.
- So ~1,300–2,000 L/day from a busy mosque (modelled) ≈ 25–38 young palms, or ≈ 7–11 grown palms in summer.

## Fact-check corrections (15 Dec 2026)
- Riyadh 1.5–2.0 m³/day was **modelled**, not measured ("the loop is unmetered, so volumes are modelled"): median 1.62 m³/day, 90% interval 1.26–2.01. The site now says ~1,300–2,000 L, modelled.
- RTI's 53% wudu share is an **estimate** by elimination (2-minute wudu, 15.2 L/min taps); data from 498 mosques, 2017–18. With a 1-minute wudu it is 46.8%.
- The ~90% support figure is from **388 Riyadh residents** (convenience sample), not worshippers at the case mosque.
- Grown date palm: the ICBA guideline PDF now returns 404; its text gave a peak of ~180 L/day. Use ~180 L/day (The National, 2022, ICBA/EAD study). The earlier "130–190" range had no source and was removed.
- Riyadh filter: fully fouled after ~12–18 months unchanged (planned cycle 3–6 months).
- Oman 2006 was itself a low-cost unit for small and medium mosques, so "simple" is not the novelty claim.
- Awqaf's current name: General Authority of Islamic Affairs, Endowments and Zakat.
- New local number: mature Ghaf at Madinat Zayed uses ~24 L/day (Jan) to ~53 L/day (Jul) (Al Yamani et al. 2018).
- Groundwater: EAD (2021) says ~60% of water used; reserves 3% fresh, 18% brackish, 79% highly saline; agriculture 84% and forests 12% of groundwater use.
