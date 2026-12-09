"""Turn condensate estimates into plant coverage, regional totals and payback (ESTIMATES)."""
import json, os
base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(base, "condensate_monthly.json")))
et = json.load(open(os.path.join(base, "et0.json")))
M = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()

def monthly_et0(loc):
    m = {}
    for t, v in zip(loc["daily"]["time"], loc["daily"]["et0_fao_evapotranspiration"]):
        m.setdefault(int(t[5:7]), []).append(v)
    return {k: sum(v) / len(v) for k, v in m.items()}

E = {"Inland (Liwa)": monthly_et0(et[0]), "Coastal (Mirfa)": monthly_et0(et[1])}
PALM_PEAK = 150      # L/day, mature palm in the peak month (sourced range ~130-190)
OFFSHOOT_AVG = 51.3  # L/day, Al-Humaid & Kassem 2005 (annual average, gross)

def palm_need(site, m):
    e = E[site]; return PALM_PEAK * e[m] / max(e.values())
def offshoot_need(site, m):
    e = E[site]; return OFFSHOOT_AVG * e[m] / (sum(e.values()) / 12)

print("Mature palm need (L/day):")
for s in E: print(f"  {s:16s}", " ".join(f"{palm_need(s, m):4.0f}" for m in range(1, 13)))
print("Offshoot need (L/day):")
for s in E: print(f"  {s:16s}", " ".join(f"{offshoot_need(s, m):4.0f}" for m in range(1, 13)))

print("\n% of a 10-mature-palm group covered (medium case):")
for key, r in C.items():
    s, b, sc = key.split("|")
    if sc != "med" or "split" in b: continue
    pct = [100 * r[str(m)] / (10 * palm_need(s, m)) for m in range(1, 13)]
    yr = sum(r[str(m)] for m in range(1, 13)) / sum(10 * palm_need(s, m) for m in range(1, 13)) * 100
    print(f"  {s:16s} {b:20s}", " ".join(f"{p:4.0f}" for p in pct), f"| year {yr:4.1f}%")

print("\nAnnual totals (m3/yr) and palm-equivalents low/med/high:")
annual = {}
for key, r in C.items():
    s, b, sc = key.split("|")
    if "split" in b: continue
    days = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    m3 = sum(r[str(m)] * days[m - 1] for m in range(1, 13)) / 1000
    palm_m3 = sum(palm_need(s, m) * days[m - 1] for m in range(1, 13)) / 1000
    annual[(s, b, sc)] = m3
    if sc == "high": print(f"  {s:16s} {b:20s}", " / ".join(f"{annual[(s, b, x)]:6.1f}" for x in ("low", "med", "high")),
                         "m3 | palm-eq:", " / ".join(f"{annual[(s, b, x)] / palm_m3:4.1f}" for x in ("low", "med", "high")))
print("  one mature palm per year:", {s: round(sum(palm_need(s, m) * d for m, d in zip(range(1, 13), [31,29,31,30,31,30,31,31,30,31,30,31])) / 1000, 1) for s in E}, "m3")
json.dump({"|".join(k): v for k, v in annual.items()}, open(os.path.join(base, "annual.json"), "w"), indent=1)
