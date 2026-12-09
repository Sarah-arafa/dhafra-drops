"""Hourly AC-condensate model for Dhafra Drops (all inputs are ESTIMATES unless noted).

Moisture balance on one air-conditioned space, solved every hour the AC runs:
  outside air brings in  rho*V_oa*(w_out - w_room)            [kg/h]
  people add             G = people * 0.05 kg/h               [ASHRAE seated latent ~45-65 g/h]
  the coil removes       m = k*(w_room - w_adp), k = rho*V_coil*(1-BF)*duty
  steady state ->        w_room = (rho*V_oa*w_out + G + k*w_adp)/(rho*V_oa + k)
  condensate             m = max(0, k*(w_room - w_adp))       [kg/h = L/h]
Climate: Open-Meteo ERA5 hourly 2024 (climate.json).
"""
import json, math, datetime as dt

RHO = 1.15                    # kg/m3, warm air
COIL_M3H_PER_TR = 680         # ~400 cfm per ton of refrigeration
BF = 0.15                     # coil bypass factor
LATENT = 0.05                 # kg/h per seated person

def wsat(T):
    ps = 0.61094 * math.exp(17.625 * T / (T + 243.04))
    return 0.622 * ps / (101.325 - ps)

def w_of(T, RH):
    pv = RH / 100 * 0.61094 * math.exp(17.625 * T / (T + 243.04))
    return 0.622 * pv / (101.325 - pv)

# scenario-level settings: (AC switches on above T_on degC, apparatus dew point degC, compressor duty)
SCEN = {"low": (26, 11, 0.5), "med": (24, 9, 0.65), "high": (22, 7, 0.8)}

# buildings: per scenario (cooling TR, outside air m3/h, people-hours/day, on-hours)
H = lambda a, b: set(range(a, b))
BUILDINGS = {
    "Small mosque":       {"low": (12, 500, 40, H(12, 18)),  "med": (18, 1400, 75, H(10, 21)),   "high": (25, 3200, 150, H(4, 23))},
    "Large mosque":       {"low": (80, 3200, 300, H(12, 18)), "med": (120, 9600, 600, H(10, 21)), "high": (180, 23000, 1200, H(4, 23))},
    "School":             {"low": (200, 6000, 2500, H(7, 14)), "med": (350, 12000, 4500, H(7, 14)), "high": (500, 18000, 6000, H(7, 15))},
    "Majlis / farmhouse": {"low": (5, 200, 10, H(16, 24)),   "med": (10, 800, 25, H(10, 24)),    "high": (20, 2600, 60, H(0, 24))},
    "Desert camp":        {"low": (5, 300, 20, H(18, 22)),   "med": (10, 1000, 60, H(16, 24)),   "high": (20, 2600, 150, H(12, 24))},
}

def school_day(d):
    # UAE 2024 school calendar (approx.): off Sat/Sun, 1-2 Jan, 25 Mar-5 Apr, 5 Jul-23 Aug, 16-31 Dec
    if d.weekday() >= 5: return False
    md = (d.month, d.day)
    off = [((1, 1), (1, 2)), ((3, 25), (4, 5)), ((7, 5), (8, 23)), ((12, 16), (12, 31))]
    return not any(a <= md <= b for a, b in off)

def camp_open(d):
    # winter camping season, assumed mid-Oct to mid-Apr
    return (d.month, d.day) >= (10, 15) or (d.month, d.day) <= (4, 15)

def run(hourly, name, scen, override=None):
    T_on, adp, duty = SCEN[scen]
    tr, voa, ph, hours = override or BUILDINGS[name][scen]
    k = RHO * tr * COIL_M3H_PER_TR * (1 - BF) * duty
    wadp = wsat(adp)
    people = ph / len(hours)
    daily = {}
    for t, T, RH in zip(hourly["time"], hourly["temperature_2m"], hourly["relative_humidity_2m"]):
        d = dt.date.fromisoformat(t[:10]); h = int(t[11:13])
        daily.setdefault(d, 0.0)
        if h not in hours or T < T_on: continue
        if name == "School" and not school_day(d): continue
        if name == "Desert camp" and not camp_open(d): continue
        wo = w_of(T, RH)
        a = RHO * voa
        wr = (a * wo + people * LATENT + k * wadp) / (a + k)
        daily[d] += max(0.0, k * (wr - wadp))
    monthly = {}
    for d, v in daily.items(): monthly.setdefault(d.month, []).append(v)
    return {m: sum(v) / len(v) for m, v in monthly.items()}

if __name__ == "__main__":
    import os
    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    clim = json.load(open(os.path.join(base, "climate.json")))
    sites = {"Inland (Liwa)": clim[0]["hourly"], "Coastal (Mirfa)": clim[1]["hourly"]}
    out = {}
    for s, h in sites.items():
        for b in BUILDINGS:
            for sc in SCEN:
                out[f"{s}|{b}|{sc}"] = run(h, b, sc)
    # calibration: one 1.5-TR split, running 24 h, room with ~120 m3/h infiltration + 2 people
    for s, h in sites.items():
        for sc in SCEN:
            r = run(h, "cal", sc, (1.5, 120, 48, H(0, 24)))
            out[f"{s}|1.5TR split 24h|{sc}"] = r
    json.dump(out, open(os.path.join(base, "condensate_monthly.json"), "w"), indent=1)
    M = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
    for key, r in out.items():
        print(f"{key:48s}", " ".join(f"{r[m]:6.0f}" for m in range(1, 13)), f"| yr avg {sum(r.values())/12:6.0f}")
