# Dhafra Drops: what already exists and how it differs

**Summary.** Reusing mosque wudu (ablution) water is not new: Oman tested a low-cost unit in 2006, and Dubai, Bahrain, Qatar and Riyadh have run systems since [1–6]. In Abu Dhabi, a 2012 student team (Green Wudhu, Sila Abu Dhabi) proposed irrigating mosque gardens with wudu water [12], and Masdar City's two new mosques (opened 2024 and 2026) were built with a treatment unit that reuses greywater for their gardens [13–14]. Awqaf's wider mosque water work has been low-flow taps [7]. I found no low-cost add-on for an existing small mosque in Al Dhafra. Dhafra Drops does not claim to invent wudu reuse. What is new is how the water is shared and counted: the sides of the mosque take turns, the farm next door can be one more side, and every litre is logged per side.

| What exists | Who / where | What it does | Gap for Al Dhafra |
|---|---|---|---|
| Wudhu Water Works | Al Hail mosque, Oman, 2006 [1] | Low-cost, low-maintenance unit for small and medium mosques: sand trap, filter, activated carbon, chlorine tablets. Water reached irrigation limits | Chemical dosing; one outlet; no turn-taking or per-zone measurement |
| Green mosque | Khalifa Al Tajer mosque, Dubai, 2014 [2] | A large new mosque (AED 20m, 3,500 worshippers) designed to recycle used water for irrigation | Built into a new, expensive building, not retrofitted to small existing mosques |
| New-mosque rules and pilots | Bahrain, ~2020 [3] | New mosques must include wudu-water recycling; pilots at two mosques | Rules for new builds |
| Awqaf pilots | Qatar, two mosques, from June 2025 [4] | Wudu water for green areas and toilets | No published volumes yet |
| Riyadh mosque loop | Riyadh, 2026 [5] | Filtered (5 µm) wudu water drip-irrigates 117 street trees, about 12 L per tree per day. Volumes are modelled (median ~1.6 m³/day). The filter clogged completely after ~12–18 months unchanged | Pumps and filters; the paper itself flags maintenance as the weak point |
| Green Wudhu | Student team (NYUAD, KU, ZU, Sorbonne AD, ADU), Sila Abu Dhabi workshop, 2012 [12] | Proposal to collect wudu water at one mosque and irrigate its gardens; won first place and seed funding | A proposal; I found no published results or volumes |
| Masdar City mosques | Estidama mosque (opened Jan 2024) and net-zero mosque (opened 2026), Abu Dhabi [13–14] | New buildings designed with a greywater treatment unit; recycled ablution water irrigates the mosque gardens | Built into new, high-spec buildings in Masdar City, not added to small existing mosques |
| Mosque water efficiency | Abu Dhabi, RTI study of 498 mosques (2017–18) [7] | Estimated that ~53% of mosque water goes to wudu (up to 70% in large mosques); taps retrofitted at 800+ mosques | Saves water at the tap; the used water still goes to the sewer |
| Recycled Water Policy | Abu Dhabi DoE, 2019 [8] | Aims to raise recycled-water use to 100% by 2030 | City-scale treated wastewater, not on-site reuse at small mosques |

## How Dhafra Drops is different
- **The sides take turns.** A valve sends the wudu water to one side of the mosque at a time: turned by hand once a day (no tech, no electricity), or switched by a meter that sends the next batch to whichever side has had the least today (`src/lib/rotation.ts`). Turns keep it fair, let soil dry between waterings, and spread soap residue.
- **No chemicals, always underground.** A trap box for hair and sand, then a buried pipe with holes in gravel under each row of trees. Nobody touches the water, and no puddles form.
- **The farm next door as one more side**, for its young palms, if it is close and no road is in between.
- **Every litre counted per side.** That gives Awqaf and the mosque a number, not a promise.
- **Made for Al Dhafra's trees:** young date palms (~51 L/day) and Ghaf, measured at Madinat Zayed at ~53 L/day in July [9–10].

## Honest limits
- Untreated wudu water carries bacteria (the Riyadh samples exceeded Saudi reuse limits) [5]. That is why it stays underground.
- Abu Dhabi's rules for on-site greywater reuse at mosques still need confirming with DoE and Awqaf.
- Supply varies (Fridays, Ramadan). A grown palm needs ~180 L/day at the summer peak [11], so for the farm next door this is a top-up for young palms, not a fix.

## What I borrow
- From Oman [1]: keep it low-cost and low-maintenance, and size it for small and medium mosques.
- From Riyadh [5]: plan the cleaning schedule from day one (the trap box is emptied weekly), and measure volumes instead of modelling them.
- From RTI [7]: mosque water use in Abu Dhabi can be measured from meters, so one-hour drain tests can be checked against them.

## Sources
1. Prathapar et al. (2006), "Wudhu Water Works", Int. J. Environmental Studies 63(3):283–292. https://doi.org/10.1080/00207230600773257
2. Khaleej Times (20 Jul 2014), Dh20 million green mosque opens in Dubai. https://www.khaleejtimes.com/nation/general/dh20-million-green-mosque-opens-in-dubai
3. Zawya / GDN (~2020), Green rules for new mosques in Bahrain. https://www.zawya.com/en/business/green-rules-for-new-mosques-in-bahrain-njdarx3d
4. The Peninsula (23 Jun 2025), Awqaf ablution-water pilots, Qatar. https://thepeninsulaqatar.com
5. Kotbi, Al-Muqbil & Kotbi (2026), Sustainability 18(23):12048. https://www.mdpi.com/2071-1050/18/23/12048
6. Zaied (2016), Applied Water Science 7:2329 (review; 3–7 L per wudu, citing Abu Rozaiza). https://link.springer.com/article/10.1007/s13201-016-0407-2
7. Marinshaw & Qawasmeh (2020), Water use in mosques, RTI International. https://www.rti.org/rti-press-publication/water-use-mosques
8. Abu Dhabi DoE, World Water Day statement (22 Mar 2021). https://www.doe.gov.ae/en/Media-Centre/News/WWD-2021-Undersecretary-Statement
9. Al-Humaid & Kassem (2005), Arab Universities J. Agric. Sci. 13(3):581–607 (young date palm 51.3 L/day). https://agris.fao.org/search/en/records/67598a42c7a957febdfb7adb
10. Al Yamani et al. (2018), Agricultural Water Management 203:105–114 (Ghaf, Madinat Zayed). https://ideas.repec.org/a/eee/agiwat/v203y2018icp105-114.html
11. The National (25 Feb 2022), ICBA / EAD date palm irrigation study. https://www.thenationalnews.com/uae/environment/2022/02/25/software-could-help-to-save-up-to-80-per-cent-of-water-used-on-uae-farms
12. NYU Abu Dhabi (Nov 2012), Green Wudhu solution takes first place in student workshop Sila Abu Dhabi. https://nyuad.nyu.edu/en/news/latest-news/honors-and-awards/2012/november/green-wudhu-solution-takes-first-place-in-student-workshop-sila-abu-dhabi.html
13. Masdar City (21 Feb 2024), Masdar City opens its first mosque. https://masdarcity.ae/news-and-media/news/2024/02/21/masdar-city-opens-its-first-mosque-with-a-focus-on-community-and-the-environment
14. Gulf News (2026), Abu Dhabi's first net-zero mosque opens as Ramadan begins. https://gulfnews.com/uae/abu-dhabis-first-net-zero-mosque-opens-as-ramadan-begins-1.500447462
