import json, sys, time, urllib.request, urllib.parse
AREAS = {
    "Liwa": (22.85, 53.20, 23.30, 54.70),
    "Madinat Zayed": (23.60, 53.60, 23.76, 53.82),
    "Ghayathi": (23.78, 52.74, 23.92, 52.90),
    "Mirfa": (24.04, 53.38, 24.16, 53.55),
    "Ruwais": (24.05, 52.60, 24.18, 52.82),
}
GREEN = """(
  nwr[landuse~"^(farmland|orchard|farmyard|plant_nursery|grass|meadow|village_green|allotments)$"]({b});
  nwr[place=farm]({b});
  nwr[leisure~"^(park|garden)$"]({b});
  nwr[natural=wood]({b});
)->.g;"""
MOSQ = '(nwr[amenity=place_of_worship]({b}); nwr[building=mosque]({b}); nwr[name~"مسجد|[Mm]osque|[Mm]asjid"]({b});)'
SCHOOL = 'nwr[amenity~"^(school|kindergarten)$"]({b})'
OTHER = 'nwr[amenity~"^(community_centre|townhall|hospital|clinic|doctors|police|fire_station)$"]({b})'

def q(body):
    data = urllib.parse.urlencode({"data": "[out:json][timeout:180];" + body}).encode()
    for url in ["https://maps.mail.ru/osm/tools/overpass/api/interpreter"]*6:
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, data, headers={"User-Agent": "dhafra-drops-hackathon"}), timeout=200)
            return json.load(r)
        except Exception as e:
            print("  retry", url, e, file=sys.stderr); time.sleep(20)
    raise SystemExit("overpass failed")

def count(res):
    return int(res["elements"][0]["tags"]["total"])

import os
out = json.load(open("osm_counts.json")) if os.path.exists("osm_counts.json") and "--resume" in sys.argv else {}
for name, bb in AREAS.items():
    if name in out: continue
    b = ",".join(map(str, bb))
    row = {}
    body = GREEN.format(b=b) + f"""
    .g out count;
    nwr[landuse~"^(farmland|orchard|farmyard)$"]({b}); out count;
    nwr[place=farm]({b}); out count;
    {MOSQ.format(b=b)}->.m; .m out count;
    {SCHOOL.format(b=b)}->.s; .s out count;
    {OTHER.format(b=b)}->.o; .o out count;
    way[building]({b}); out count;
    """
    for d in (50, 100, 200):
        body += f"nwr.m(around.g:{d}); out count; nwr.s(around.g:{d}); out count;"
    res = q(body)["elements"]
    c = [int(e["tags"]["total"]) for e in res]
    keys = ["green_areas", "farm_landuse", "place_farm", "mosques", "schools", "other_public", "buildings"]
    row = dict(zip(keys, c[:7]))
    for i, d in enumerate((50, 100, 200)):
        row[f"mosques_{d}m"] = c[7 + 2*i]; row[f"schools_{d}m"] = c[8 + 2*i]
    out[name] = row
    print(name, row, flush=True)
    json.dump(out, open("osm_counts.json", "w"), indent=1)
    time.sleep(3)
json.dump(out, open("osm_counts.json", "w"), indent=1)
