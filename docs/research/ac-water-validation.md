# Dhafra Drops: checking the idea against real data

Hackathon: Al Dhafra Region, Track 1 (Environment: protecting water). Prepared 9 Dec 2026.

Every number has a label:
- **[S]** means SOURCED, with the link.
- **[E]** means ESTIMATED, with the assumption next to it.
- **[S\*]** means it came from a search summary of that source, but I couldn't open the original to check it.

---

## 5-line summary

1. **Verdict: MAYBE. It's worth doing as a targeted pilot, not as a region-wide fix.**
2. On the coast (Mirfa, Ruwais), a large mosque or a school gives roughly 100–1,400 L/day in summer. That could cover about half to all of a 10-palm group in Aug–Nov. **[E]**
3. Inland in Liwa, where most of the farms are, the air is much drier. A farmhouse or small mosque gives only about 10–80 L/day, which is less than one palm's need. **[E]**
4. Even if 10 % of farmhouses plus 40 big buildings were connected, the total is about 0.01 % of what Al Dhafra's palms need. **[E]** The real value is in metering, awareness and showing that the idea works, not in volume.
5. Groundwater is almost free to pump at the farm electricity price (4.5 fils/kWh) **[S]**, so the money payback is weak. Only large coastal buildings pay back quickly, and only if you value the water at the recycled-water tariff (AED 1.7/m³) **[S]**.

**Change to your pitch:** lead with "large mosques and schools beside green areas, coastal belt first". Don't lead with "every farm majlis in Liwa".

---

## 1. Map data: how many possible sites?

**Method.** I queried OpenStreetMap through the Overpass API on 9 Dec 2026, using one bounding box per town. Proximity is measured from a mosque or school to the nearest farmland, orchard, park, garden or grass polygon.

| Town | Green/farm areas in OSM | Farm polygons | Mosques | Schools | Other public bldgs | Buildings mapped | Mosques ≤50/100/200 m of green | Schools ≤50/100/200 m |
|---|---|---|---|---|---|---|---|---|
| Liwa (whole crescent) | 129 | 125 | 6 | 0 | 4 | 2,589 | 0 / 0 / 0 | 0 / 0 / 0 |
| Madinat Zayed | 129 | 83 | 10 | 3 | 5 | 1,414 | 1 / 1 / 3 | 0 / 0 / 1 |
| Ghayathi | 93 | 89 | 1 | 1 | 4 | **10** | 0 / 0 / 1 | 0 / 0 / 0 |
| Mirfa | 30 | 15 | 4 | 3 | 4 | 58 | 0 / 0 / 1 | 0 / 0 / 0 |
| Ruwais | 86 | 36 | 32 | 20 | 15 | 3,472 | 2 / 4 / 5 | 0 / 0 / 3 |

All of these are **[S]**: OpenStreetMap via Overpass (maps.mail.ru mirror), © OSM contributors, ODbL.

**How complete is the map? Very incomplete outside Ruwais.** Compare it with the official farm counts **[S]** ([SCAD Agriculture Statistics 2019, Tables 1.5, 1.13 and 1.44](https://scad.gov.ae/documents/20122/2310653/Agriculture%2520Statistics_2019_Annual_Yearly_en.pdf/404832c3-1ca0-4d8b-04fc-2ede02c549c7)):

| Area (SCAD name) | Working farms (2019) | Working wells (of total) | Farm polygons in OSM |
|---|---|---|---|
| Muzairaa (Liwa) | 1,457 | 2,620 (of 5,134) | 125 (whole Liwa) |
| Madinat Zayed | 496 | 838 (of 1,529) | 83 |
| Ghayathi | 441 | 885 (of 1,672) | 89 |
| Al Mirfaa | 93 | n/a | 15 |
| **Al Dhafra total** | **7,686** (8,492 incl. idle) | **13,314** | — |

So OSM has under 10 % of Liwa's farms, and almost no mosques or schools in Liwa or Ghayathi. **Ghayathi has only 10 buildings mapped.** The proximity counts above are therefore a floor, not a real count.

**Do this yourself** to get a better count: Google Places needs a paid API key, which I don't have. Two options:

1. On **overpass-turbo.eu**, paste the query below, then click Run. Change `{{bbox}}` by moving the map to the town.
   ```
   [out:json][timeout:120];
   ( nwr[landuse~"^(farmland|orchard|farmyard|plant_nursery|grass|meadow)$"]({{bbox}});
     nwr[leisure~"^(park|garden)$"]({{bbox}}); )->.g;
   ( nwr[amenity=place_of_worship]({{bbox}}); nwr[building=mosque]({{bbox}});
     nwr[name~"مسجد|[Mm]osque|[Mm]asjid"]({{bbox}}); )->.m;
   nwr[amenity~"^(school|kindergarten)$"]({{bbox}})->.s;
   nwr.m(around.g:100)->.m100;  nwr.s(around.g:100)->.s100;
   (.m100; .s100;); out center;
   ```
   Change `100` to `50` or `200` for the other distances.
2. **For Liwa, count by hand on satellite imagery.** In Google Earth or Google Maps satellite view, take 2–3 sample villages (for example Mezaira'a, Hameem, Al Mariah). Count mosques with a farm or palm block within about 100 m (use the ruler tool). Then scale up by the SCAD farm counts above. **This is the single most useful thing you can add to your pitch.**

---

## 2. Climate data (2024, monthly averages)

**[S]** [Open-Meteo historical API](https://open-meteo.com/en/docs/historical-weather-api) (ERA5 reanalysis, hourly, 2024). The grid points it used were 23.16 N 53.81 E and 24.08 N 53.41 E. "Humidity ratio" means grams of water per kg of air, which is what drives condensate.

| Month | Liwa T (°C) | Liwa RH (%) | Liwa dew pt (°C) | Liwa g/kg | Mirfa T (°C) | Mirfa RH (%) | Mirfa dew pt (°C) | Mirfa g/kg |
|---|---|---|---|---|---|---|---|---|
| Jan | 19.9 | 59 | 10.0 | 7.9 | 20.6 | 64 | 12.9 | 9.5 |
| Feb | 20.4 | 59 | 10.7 | 8.2 | 20.3 | 69 | 13.9 | 10.1 |
| Mar | 23.6 | 52 | 11.7 | 9.0 | 22.7 | 66 | 15.3 | 11.1 |
| Apr | 27.8 | 40 | 10.1 | 8.3 | 26.1 | 57 | 15.7 | 11.7 |
| May | 33.2 | 32 | 11.2 | 8.8 | 31.1 | 52 | 18.4 | 13.8 |
| Jun | 37.8 | 23 | 9.3 | 7.9 | 34.4 | 51 | 21.0 | 16.4 |
| Jul | 38.1 | 29 | 13.9 | 10.9 | 35.5 | 53 | 23.0 | 18.7 |
| Aug | 37.6 | 40 | 19.7 | 14.9 | 35.3 | 63 | 26.4 | **22.2** |
| Sep | 34.8 | 44 | 17.4 | 13.4 | 33.5 | 64 | 24.7 | 20.1 |
| Oct | 31.1 | 50 | 17.8 | 13.1 | 31.0 | 61 | 22.3 | 17.1 |
| Nov | 25.9 | 62 | 16.5 | 12.1 | 25.9 | 74 | 20.5 | 15.3 |
| Dec | 19.6 | 65 | 11.7 | 8.8 | 20.9 | 70 | 14.7 | 10.6 |

**Key point:** an AC coil only drips when the air's dew point is above roughly 8–12 °C. In Liwa, May–July air is hot but **dry**, with a dew point of 9–14 °C. That means little water exactly when palms are thirstiest. Mirfa's air holds about 1.5–2× more water from May to Oct.

---

## 3. Water estimate per building

### Formula **[E]**, run every hour of 2024 that the AC is on

A moisture balance on the air-conditioned room:

- Water coming in = outside air flow × (outdoor humidity − room humidity) + people × 0.05 kg/h
- Water removed by the coil = k × (room humidity − coil humidity), where k = 1.15 × (680 m³/h per ton × tons) × (1 − 0.15) × compressor duty
- At steady state the two are equal. Solve for the room humidity; condensate (L/h) = water removed by the coil, or 0 if that is negative.

Fixed assumptions:
- Air density 1.15 kg/m³.
- Coil airflow about 400 cfm per ton (680 m³/h).
- Coil bypass factor 0.15.
- Seated person gives off about 50 g/h of moisture (typical engineering-handbook range is roughly 45–65 g/h).

| Scenario | AC turns on above | Coil dew point | Compressor duty |
|---|---|---|---|
| Low | 26 °C | 11 °C | 50 % |
| Medium | 24 °C | 9 °C | 65 % |
| High | 22 °C | 7 °C | 80 % |

| Building **[E]** | Cooling (tons) L / M / H | Outside air + leaks (m³/h) L / M / H | People-hours/day | AC hours | Notes |
|---|---|---|---|---|---|
| Small mosque | 12 / 18 / 25 | 500 / 1,400 / 3,200 | 40 / 75 / 150 | 12–18, 10–21, 04–23 | ~150–200 m² prayer hall |
| Large (Friday) mosque | 80 / 120 / 180 | 3,200 / 9,600 / 23,000 | 300 / 600 / 1,200 | same | ~800–1,000 m² |
| School | 200 / 350 / 500 | 6,000 / 12,000 / 18,000 | 2,500 / 4,500 / 6,000 | 07–14 (weekdays) | Off: weekends, 25 Mar–5 Apr, 5 Jul–23 Aug, 16–31 Dec (approx. 2024 calendar) |
| Majlis / farmhouse | 5 / 10 / 20 | 200 / 800 / 2,600 | 10 / 25 / 60 | 16–24, 10–24, 24 h | |
| Desert camp | 5 / 10 / 20 | 300 / 1,000 / 2,600 | 20 / 60 / 150 | 18–22, 16–24, 12–24 | Assumed open only mid-Oct to mid-Apr |

**Calibration check:** one 1.5-ton split AC running 24 h in Mirfa gives 38–47 L/day in August in my model. The measured values in the table further down are 51–56 L/day per unit in coastal Egypt, and about 56 L/day average per split unit in Jeddah. **My model is slightly conservative for humid coasts.** Inland Liwa gives only 19–27 L/day for the same unit.

### Results: litres per day, MEDIUM case (low–high range in the right-hand column)

**Inland (Liwa, Madinat Zayed, Ghayathi)**

| Building | Jan | Feb | Mar | Apr | May | Jun | Jul | Aug | Sep | Oct | Nov | Dec | Year avg (low–high) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Small mosque | 6 | 8 | 24 | 20 | 16 | 7 | 32 | 79 | 42 | 61 | 44 | 9 | 29 (4–185) |
| Large mosque | 38 | 53 | 167 | 137 | 110 | 51 | 224 | 541 | 289 | 417 | 303 | 62 | 199 (24–1,330) |
| School | 18 | 59 | 103 | 196 | 252 | 202 | 29 | 140 | 545 | 533 | 305 | 44 | 202 (78–398) |
| Majlis / farmhouse | 3 | 5 | 15 | 14 | 14 | 9 | 31 | 64 | 40 | 49 | 32 | 5 | 23 (3–201) |
| Desert camp | 2 | 2 | 9 | 4 | 0 | 0 | 0 | 0 | 0 | 25 | 21 | 2 | 5 (1–32) |

**Coastal (Mirfa, Ruwais)**

| Building | Jan | Feb | Mar | Apr | May | Jun | Jul | Aug | Sep | Oct | Nov | Dec | Year avg (low–high) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Small mosque | 6 | 12 | 33 | 58 | 90 | 113 | 160 | 202 | 162 | 137 | 117 | 21 | 93 (15–412) |
| Large mosque | 43 | 81 | 228 | 396 | 619 | 773 | 1,099 | 1,381 | 1,111 | 938 | 803 | 143 | 635 (99–2,970) |
| School | 19 | 36 | 94 | 304 | 415 | 520 | 86 | 244 | 833 | 720 | 496 | 93 | 322 (133–641) |
| Majlis / farmhouse | 3 | 7 | 21 | 42 | 71 | 94 | 125 | 153 | 125 | 102 | 84 | 12 | 70 (10–428) |
| Desert camp | 1 | 4 | 13 | 12 | 0 | 0 | 0 | 0 | 0 | 43 | 61 | 4 | 12 (1–64) |

**What the numbers say:**
- **Desert camps** run in winter, when there is almost no condensate. Drop them from the pitch.
- **Schools** are closed in July and August, the hottest months.
- **The range is wide**, about 10× between low and high. The biggest unknown is how much outside air leaks in. One week of measuring a real mosque with a bucket and a stopwatch would narrow this a lot.

### Checking your published figures

| Your figure | What I found | Label |
|---|---|---|
| ~1 L/day home AC (dry), ~68 L/day (humid) | These are rough **estimates** by Brad Lancaster (rainwater-harvesting author), quoted in Gulf News. They are not measurements. He also gives 1,900 L/day for a large commercial AC in a dry climate and 7,500 L/day in a humid one. | [S] [Gulf News, 2018](https://gulfnews.com/business/recycling-ac-waste-water-1.1335940) |
| ~51–56 L/day per unit, "Saudi summer study" | **Correction: this study is from Egypt (Horus University, New Damietta), not Saudi Arabia.** 113 units: daily maxima of 51.24 (Jun), 51.56 (Jul), 55.65 (Aug) and 53.32 L (Sep); about 5,978 L/day for the building. | [S] [Elbrashy et al., 2025, Water Resources Management](https://doi.org/10.1007/s11269-025-04203-9) |
| ~2,000 L/day for one UAE building | **I couldn't find this.** The closest is Lancaster's 1,900 L/day generic estimate (above). Don't use it as a UAE measurement. | — |
| More: Jeddah, Saudi Arabia | Split AC: **20,614 L/year** (about 56 L/day average); window AC: 8,725 L/year | [S] [AlGhamdi et al., 2024](https://doi.org/10.1007/s40899-024-01122-2) |
| More: Dubai home | One courtyard split unit: "about 80 to 100 litres a day" (anecdote, 2009) | [S] [The National, 2009](https://thenationalnews.com/uae/environment/air-con-drips-can-water-a-garden-1.585638) |
| More: KAUST campus, Saudi (Red Sea coast) | 10,747–25,792 m³/yr **per large building** (≈29–71 m³/day); 11–28 % of campus irrigation | [S] [KAUST / Amec Foster Wheeler feasibility study, 2016](https://sustainabilitysdgs.kaust.edu.sa/assets/pdf/sdg6_evd/FeasibilityStudy%20on%20Condensate%20Water%20rev1.pdf) |
| More: Dhahran, Saudi | 1.5-ton split unit: 1.26, 1.29, 2.50 and 2.33 kg per ton per cooling-degree-day (Jun–Sep) | [S\*] [Al-Farayedhi et al., 2014, Desalination](https://doi.org/10.1016/j.desal.2014.05.002) |
| More: Abu Dhabi hospital | Studied AHU condensate for landscape irrigation; there is a winter shortfall because condensate peaks in summer | [S] [Seguela et al., 2020](https://doi.org/10.1007/s41101-020-00095-5) |

---

## 4. How many plants does it help?

### Plant water needs

| Plant | Figure | Label |
|---|---|---|
| Mature date palm, peak summer | ICBA field work: about 130–190 L/day | [S\*] (Al-Muaini et al., [Agric. Water Mgmt 222, 2019](https://econpapers.repec.org/RePEc:eee:agiwat:v:222:y:2019:i:c:p:213-220)) |
| Mature palm, recommended | "300 litres of water a day"; some farmers apply 2,100 L | [S] [Gulf News (ADFSC)](https://gulfnews.com/uae/environment/excessive-watering-poses-danger-to-date-palm-trees-in-abu-dhabi-1.1030365), [The National, 2014](https://www.thenationalnews.com/uae/environment/two-and-a-half-times-more-water-used-to-irrigate-palm-trees-than-needed-1.468588) |
| Mature palm, subsurface irrigation in practice | 115 L/day per tree (Al Ain farm trial) | [S] [The National, 2012](https://www.thenationalnews.com/uae/date-trees-prospering-from-irrigation-1.357632) |
| Mature palm, Saudi lysimeter study | 87–297 L/day, average 182 | [S\*] [Al-Omran et al., 2019](https://doi.org/10.1007/s13201-019-0936-6) |
| **Offshoot (young palm)** | **51.3 L/day** gross (Qassim, Saudi Arabia) | [S] [Al-Humaid & Kassem, 2005](https://agris.fao.org/search/en/records/67598a42c7a957febdfb7adb) |
| Shrubs / flower beds | About 6 L per m² per day; small trees about 12 L/m²/day | [S\*] [The National](https://www.thenationalnews.com/uae/environment/uae-s-green-fingered-residents-are-wasting-huge-amounts-of-water-1.944080) |

**Your 75–150 L/day is reasonable** for real palm water use. The 300 L/day figure is what's *recommended* to apply, which is still far below what many farms pour.

**Model used [E]:**
- A mature palm needs 150 L/day in the peak month. Other months are scaled by the reference evapotranspiration (ET₀) for that month **[S]**, from [Open-Meteo](https://open-meteo.com/en/docs/historical-weather-api). This gives about 53–59 L/day in winter.
- That works out to **about 37 m³ per palm per year.**
- Offshoots are scaled the same way, around an average of 51.3 L/day (27–76 L/day across the year).

### % of a 10-mature-palm group covered, MEDIUM case [E]

| Site | Jan | Feb | Mar | Apr | May | Jun | Jul | Aug | Sep | Oct | Nov | Dec | Whole year |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Inland small mosque | 1 | 1 | 3 | 2 | 1 | 0 | 2 | 6 | 4 | 6 | 7 | 2 | 2.8 % |
| Inland large mosque | 7 | 7 | 20 | 12 | 8 | 3 | 15 | 43 | 26 | 43 | 45 | 12 | 19.6 % |
| Inland school | 3 | 8 | 12 | 18 | 18 | 13 | 2 | 11 | 48 | 56 | 46 | 8 | 19.9 % |
| Inland majlis/farmhouse | 1 | 1 | 2 | 1 | 1 | 1 | 2 | 5 | 4 | 5 | 5 | 1 | 2.3 % |
| Inland desert camp | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 3 | 0 | 0.5 % |
| Coastal small mosque | 1 | 2 | 4 | 5 | 6 | 8 | 11 | 16 | 14 | 13 | 16 | 3 | 8.7 % |
| **Coastal large mosque** | 6 | 11 | 25 | 36 | 43 | 52 | 73 | **108** | 93 | 86 | 108 | 23 | **59.5 %** |
| Coastal school | 3 | 5 | 10 | 28 | 29 | 35 | 6 | 19 | 70 | 66 | 67 | 15 | 30.2 % |
| Coastal majlis/farmhouse | 0 | 1 | 2 | 4 | 5 | 6 | 8 | 12 | 10 | 9 | 11 | 2 | 6.6 % |

**Easier way to say it: how many palms' worth of water per year [E] (low / medium / high)**

| Site | Inland | Coastal |
|---|---|---|
| Small mosque | 0.0 / 0.3 / 1.8 palms | 0.1 / 0.9 / 3.9 |
| Large mosque | 0.2 / 2.0 / 13 | 0.9 / **6.0** / 28 |
| School | 0.8 / 2.0 / 3.9 | 1.2 / 3.0 / 6.0 |
| Majlis / farmhouse | 0.0 / 0.2 / 2.0 | 0.1 / 0.7 / 4.0 |
| Desert camp | 0.0 / 0.1 / 0.3 | 0.0 / 0.1 / 0.6 |

**Better match:** use the water for **offshoots, young palms and shrubs**, not mature palms. They need a third of the water or less, and they are what a mosque garden or farm edge usually has. For example, an inland large mosque (medium case) gives enough water in a year for about **4 offshoots**, although in the driest months (May–Jul) it falls short. **[E]**

### Rough Al Dhafra total [E]

Assumptions:
- **10 %** of the 7,686 working farms **[S]** (SCAD) connect their farmhouse or majlis (769 sites).
- 20 large mosques and 20 schools next to green areas are connected.
- All sites are inland, since that is where the farms are.

| | Low | Medium | High |
|---|---|---|---|
| Water per year | ~1,500 m³ | **~9,600 m³** (≈ 26 m³/day) | ~69,000 m³ |
| Equals mature palms fully watered | ~40 | **~260** | ~1,860 |
| Share of the palms in ADAFSA's survey (2.35 M palms × 37 m³ ≈ 87 M m³/yr) | ~0.002 % | **~0.01 %** | ~0.08 % |

The palm count comes from [ADAFSA via Zawya](https://www.zawya.com/en/world/middle-east/adafsa-implements-integrated-strategy-to-develop-date-palm-cultivation-production-in-abu-dhabi-jwaou78y): "2,353,855 palms were inspected in 7,513 farms". **[S]**

**Takeaway:** the volume is honest but tiny. **Pitch the idea as a pilot for metering and behaviour change, and for gardens and offshoots, not as a groundwater solution.**

---

## 5. Costs (UAE retail, Dec 2026, excluding labour)

| Item | Price | Label |
|---|---|---|
| PE irrigation pipe, 15 mm × 100 m | AED 90.90 (≈ 0.9 AED/m) | [S\*] [Carrefour UAE](https://www.carrefouruae.com/mafuae/en/hose-pipe/egardenkart-garden-irrigation-pipe-100-meter-15mm-irrigation-hose-for-garden-irrigation-system-polyethylene-garden-hose-pipe-kit-with-connectors-efficient-water-hose-for-garden-100-meters-/p/880029600241) |
| 16 mm drip supply pipe, 25 m | AED 39 (≈ 1.6 AED/m) | [S\*] [Desertcart UAE](https://www.desertcart.ae/products/676747745-nextgen-agro-drip-irrigation-16mm-diameter-main-supply-line-pipe) |
| Drip kit (Rain Bird) | AED 253.28 | [S\*] [Carrefour UAE](https://www.carrefouruae.com/mafuae/en/watering-accessories/rain-bird-pottedkit-drip-irrigation-kit-full-circle-1-4/p/3233005271365) |
| Clay pot (olla), 1.75 L, imported | AED 202 each. Local terracotta from a potter is likely far cheaper, but I couldn't verify a price. | [S\*] [Desertcart UAE](https://www.desertcart.ae/products/112716274-olla-irrigation-pot) |
| Flow counter: mechanical ½" water meter | AED 19 | [S\*] [Desertcart UAE](https://www.desertcart.ae/products/48430903-single-jet-cold-water-meter-1-2-bsp-15mm) |
| Flow counter: digital Hall sensor (needs a logger) | AED 46–87 | [S\*] Desertcart UAE listings |
| Small condensate pump (where gravity fails) | AED 200 (3 W unit), AED 290–512 for larger ones | [S\*] [Desertcart UAE](https://www.desertcart.ae/products/541173654-airshi-automatic-condensate-pump-3w-mini-split-havc-condensate-pump.md) |
| Simple mesh/screen filter + fittings | AED 50–100 | **[E] not verified** |

**Typical kit [E]:**
- **Gravity site** (30 m pipe + filter/fittings + mechanical meter + drip kit): **about AED 380–470.**
- **Pumped site:** add **AED 200–512.**
- Pump electricity: 3 W × 12 h ≈ 0.04 kWh/day, or **about AED 3/year** even at the 20 fils/kWh commercial rate. That's negligible.

### What the saved water is worth

| Basis | Value | Label |
|---|---|---|
| ADDC recycled-water (TSE) tariff | **AED 1.7 per m³** | [S] [ADDC Rates & Tariffs 2025](https://www.addc.ae/en-US/business/Pages/RatesAndTariffs2025.aspx) |
| ADDC drinking-water tariff (for comparison only, since you won't replace it) | AED 7.84 per m³ | [S\*] same page |
| Electricity to pump groundwater | 4.5 fils/kWh agricultural tariff **[S]** ([ADDC](https://www.addc.ae/en-US/business/Pages/RatesAndTariffs2025.aspx)). Energy = 1000 × 9.81 × 50 m ÷ 0.5 efficiency ≈ 0.27 kWh/m³. At the farm tariff that is **~1.2 fils/m³**; at the 28–33 fils true supply cost it is ~8–9 fils/m³. | [E] I assumed a 50 m lift and 50 % pump efficiency; I couldn't find a real Liwa well depth or pumping cost |

### Simple payback (gravity kit about AED 425, medium case, valued at AED 1.7/m³) [E]

| Site | m³/yr | AED/yr | Payback |
|---|---|---|---|
| Coastal large mosque | 233 | 396 | **~1 year** |
| Coastal school | 117 | 200 | ~2 years |
| Inland large mosque / school | 73–74 | ~125 | ~3.5 years |
| Coastal small mosque | 34 | 58 | ~7 years |
| Inland small mosque | 11 | 18 | ~24 years |
| Inland majlis/farmhouse | 9 | 15 | ~28 years |
| Any site, if valued at the groundwater pumping cost | — | < AED 1 | **Never** |

**Honest message:** the money case only works for big buildings, and only if the water is valued at what TSE would cost. For a Liwa farmer pumping cheap groundwater there's no money reason to do this. The reason is **protecting the aquifer**, which is exactly what Track 1 is about. Make that the core of the pitch.

---

## 6. Rules and risks

### Who to ask

| Party | Why | Label |
|---|---|---|
| **Awqaf** (General Authority of Islamic Affairs, Endowments and Zakat) | Owns and funds mosque maintenance (AED 140 M for all Abu Dhabi mosques, June 2025) | [S] [Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/community/general-authority-of-islamic-affairs-endowments-and-zakat-allocates-aed140m-for-maintenance-of-mosques-in-abu-dhabi/) |
| **Musanada** | Reported to manage about 1,500 mosques for Awqaf, so it would carry out any change to the drain pipework | [S\*] (search summary of press reports; not confirmed) |
| Abu Dhabi Mosque Development Regulations (ADMDR) | Apply to refurbishment of existing mosques. Vol. 3 covers operation and maintenance. I couldn't see what approvals they require. | [S\*] |
| ADEK / school operator | Public schools (assumed process; not verified) | [E] |
| ADAFSA | Farms and palm irrigation advice | [S] (SCAD tables cite ADAFSA as the data owner) |
| Al Dhafra Region Municipality | Public land and pipes crossing plots. It already cut irrigation water use 75 % and removed 61,611 thirsty trees. **Good ally.** | [S] [The National, 2022](https://www.thenationalnews.com/uae/environment/2022/04/23/water-consumption-for-irrigation-slashed-by-75-per-cent-in-abu-dhabis-al-dhafrah-region) |
| Neighbour or landowner | Any pipe crossing a plot boundary needs written consent | [E] |

### Water quality

| Risk | Evidence | What to do |
|---|---|---|
| **Very low salt content** | Abu Dhabi hospital study: condensate's low dissolved salt content affects how well soil absorbs water | Blend it, or let it mix with normal irrigation water in the same root zone. [S] [Seguela et al., 2020](https://doi.org/10.1007/s41101-020-00095-5) |
| Metals (copper, zinc) from the coils and pipes | Jeddah: pH, TDS, heavy metals etc. were within irrigation limits [S] [AlGhamdi 2024](https://doi.org/10.1007/s40899-024-01122-2). Qatar: traces of zinc and copper [S\*] [Qatar University](https://qspace.qu.edu.qa/handle/10576/45992) | Fine for irrigation. Test once per site. |
| Bacteria / Legionella in stagnant water | Jeddah: non-pathogenic bacteria found only in window units [S]. KAUST: sample periodically, and disinfect if people could touch the water [S] | **Your no-tank, buried-pot / subsurface-drip design is the right answer.** No standing water and no spray. |
| Mosque wudu water mixing in | — | Keep the AC drain line separate from the wudu drain. [E] |

### Rules specific to condensate

- **I couldn't confirm any UAE rule that requires or bans reusing condensate for irrigation.**
- A third-party guide claims Estidama Pearl treats condensate recovery as a "mandatory consideration". I couldn't verify this in the official Pearl manual, so **don't quote it**.
- DoE water-quality regulations were amended to cover "atmospheric water recovery". **[S\*]** ([DoE](https://www.doe.gov.ae/-/media/Project/DOE/Department-Of-Energy/Media-Center-Publications/Water-Quality-Regulations-Schedule-2-Ammendment.pdf)) Check whether this covers AC condensate. It probably targets drinking-water machines.

---

## 7. What already exists, and how yours is different

| Project | Where | What | Label |
|---|---|---|---|
| KAUST campus condensate recovery (feasibility) | Thuwal, Saudi Arabia | Large AHU buildings → sumps, pumps, **central tanks, UV treatment** → campus irrigation; 11–28 % of demand | [S] |
| Medical facility case study | Abu Dhabi | AHU condensate for landscape irrigation and water features; soil-quality concerns | [S] |
| Horus University | Egypt | 113 units → about 6 m³/day; proposes irrigation and cleaning | [S] |
| Jeddah AC study | Saudi Arabia | Quantity and quality of split vs window units | [S] |
| Qatar University study | Doha | Condensate as an alternative water source | [S\*] |
| UAE "5 trees per household from AC water" idea | UAE | Reported proposal: 10–15 L per unit per day | [S\*] (news search result only; couldn't open the article) |
| Khalifa Al Tajer "green mosque" | Dubai | Recycles *used* (wudu) water for irrigation, **not** condensate | [S\*] [Khaleej Times](https://www.khaleejtimes.com/nation/general/dh20-million-green-mosque-opens-in-dubai) |

**How Dhafra Drops is different:**
- It covers **many tiny rural sites**, where earlier work covers a few big campuses.
- It uses **no tanks, no treatment plant and no trucks**: gravity and buried pots or subsurface drip.
- Each site is **metered**, so there's a public "litres saved" figure per mosque or school.
- It targets **groundwater in a farming region**, where other projects replace desalinated water in cities.

---

## What I could not verify

1. A real count of mosques and schools within 50/100/200 m of farms. The OSM data is far too sparse, and Google Places needs an API key.
2. The "~2,000 L/day for one UAE building" figure. I found no source.
3. Groundwater pumping cost per m³ in Liwa, and typical well depths. I used a physics estimate instead.
4. Official ICBA or Al-Muaini seasonal palm figures. The PDFs wouldn't load, so I used the figures from search summaries.
5. Estidama or Abu Dhabi rules on condensate reuse, and the exact Awqaf/Musanada approval process.
6. Local prices for clay pots (only an imported AED 202 listing), filters and installation labour.
7. Real AC sizes and run hours for Al Dhafra mosques and schools. All the building inputs are my assumptions.

## Best next steps (to make this a winning pitch)

1. **Measure one real site.** Put a bucket under the AC drain at one mosque for 1 hour at noon and 1 hour after Isha, and log the litres. One real Al Dhafra number beats every estimate here.
2. **Pick the coastal belt first** (Mirfa, Ruwais, Al Dhafra coast). Mosques there with palm or shrub gardens are your best sites.
3. **Re-target the plants:** offshoots, young palms and mosque gardens, not mature farm palms.
4. **Lead with aquifer protection and metering**, not money.

*Files are in `~/Downloads/Dhafra_Drops/`: the climate data, OSM counts, and model scripts (`scripts/condensate.py`, `scripts/plants.py`). You can change any assumption and re-run them.*
