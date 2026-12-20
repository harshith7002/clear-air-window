import json
import urllib.request
import urllib.parse
from datetime import datetime, timedelta, timezone
from concurrent.futures import ThreadPoolExecutor

IST = timezone(timedelta(hours=5, minutes=30))
API = "https://air-quality-api.open-meteo.com/v1/air-quality"
MAX_GROUNDS = 5
DAY_START, DAY_END = 6, 21  # practice must fit between 6 AM and 9 PM
WINDOW = 2  # hours

HEADERS = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "no-store",
}


def verdict(aqi):
    if aqi is None:
        return "No data"
    if aqi <= 100:
        return "Go"
    if aqi <= 150:
        return "Light drills only"
    return "Move indoors"


def fetch(lat, lon):
    qs = urllib.parse.urlencode({
        "latitude": lat,
        "longitude": lon,
        "hourly": "us_aqi,pm2_5",
        "timezone": "Asia/Kolkata",
        "forecast_days": 2,
    })
    with urllib.request.urlopen(f"{API}?{qs}", timeout=15) as r:
        return json.loads(r.read())


def analyse(name, lat, lon, now):
    data = fetch(lat, lon)["hourly"]
    hours = []
    for t, aqi, pm in zip(data["time"], data["us_aqi"], data["pm2_5"]):
        ts = datetime.fromisoformat(t).replace(tzinfo=IST)
        hours.append((ts, aqi, pm))

    cur_hour = now.replace(minute=0, second=0, microsecond=0)
    end = cur_hour + timedelta(hours=24)
    current = next((h for h in hours if h[0] == cur_hour and h[1] is not None), None)

    # hours in the next 24h that fall inside the 6 AM - 9 PM practice day
    day = [h for h in hours if cur_hour <= h[0] < end and h[1] is not None
           and DAY_START <= h[0].hour < DAY_END]
    by_time = {h[0]: h for h in day}

    best = None
    for h in day:
        block = [by_time.get(h[0] + timedelta(hours=i)) for i in range(WINDOW)]
        if any(b is None for b in block):
            continue
        avg = sum(b[1] for b in block) / WINDOW
        pm = sum((b[2] or 0) for b in block) / WINDOW
        if best is None or avg < best["avg_aqi"]:
            best = {
                "start": h[0].isoformat(),
                "end": (h[0] + timedelta(hours=WINDOW)).isoformat(),
                "avg_aqi": round(avg),
                "avg_pm2_5": round(pm, 1),
            }
    if best:
        best["verdict"] = verdict(best["avg_aqi"])

    worst = max(day, key=lambda h: h[1]) if day else None

    win = set()
    if best:
        bs = datetime.fromisoformat(best["start"])
        win = {bs + timedelta(hours=i) for i in range(WINDOW)}
    all_by_time = {h[0]: h for h in hours}
    hourly = []
    for i in range(24):
        ts = cur_hour + timedelta(hours=i)
        h = all_by_time.get(ts)
        hourly.append({
            "hour": ts.strftime("%I %p").lstrip("0"),
            "aqi": h[1] if h else None,
            "in_window": ts in win,
        })

    return {
        "name": name,
        "lat": lat,
        "lon": lon,
        "current": {
            "time": current[0].isoformat(),
            "aqi": current[1],
            "pm2_5": current[2],
            "verdict": verdict(current[1]),
        } if current else None,
        "best_window": best,
        "worst_hour": {
            "time": worst[0].isoformat(),
            "aqi": worst[1],
            "pm2_5": worst[2],
        } if worst else None,
        "hourly": hourly,
    }


def parse_grounds(params, multi):
    raw = []
    if multi and multi.get("g"):
        raw = multi["g"]
    elif params and params.get("g"):
        # Function URLs join repeated params with commas; split on ';' too
        raw = params["g"].split(";")
    grounds = []
    for item in raw:
        for part in item.split(";"):
            bits = [b.strip() for b in part.split(",")]
            if len(bits) < 3:
                continue
            try:
                lat, lon = float(bits[-2]), float(bits[-1])
            except ValueError:
                continue
            if not (-90 <= lat <= 90 and -180 <= lon <= 180):
                continue
            name = ",".join(bits[:-2])[:40] or "Ground"
            grounds.append((name, lat, lon))
    return grounds[:MAX_GROUNDS]


def resp(code, body):
    return {"statusCode": code, "headers": HEADERS, "body": json.dumps(body)}


def lambda_handler(event, context):
    event = event or {}
    method = (event.get("requestContext", {}).get("http", {}) or {}).get("method", "GET")
    if method == "OPTIONS":
        return {"statusCode": 204, "headers": {**HEADERS,
                "Access-Control-Allow-Methods": "GET,OPTIONS",
                "Access-Control-Allow-Headers": "*"}, "body": ""}

    grounds = parse_grounds(event.get("queryStringParameters"),
                            event.get("multiValueQueryStringParameters"))
    if not grounds:
        return resp(400, {"error": "Pass grounds as ?g=Name,lat,lon (separate up to 5 with ';')"})

    now = datetime.now(IST)

    def run(g):
        try:
            return analyse(*g, now)
        except Exception as e:  # one bad ground shouldn't sink the rest
            return {"name": g[0], "lat": g[1], "lon": g[2], "error": str(e)[:200]}

    with ThreadPoolExecutor(max_workers=MAX_GROUNDS) as ex:
        results = list(ex.map(run, grounds))

    ranked = [r for r in results if r.get("best_window")]
    best_ground = min(ranked, key=lambda r: r["best_window"]["avg_aqi"])["name"] if ranked else None
    for r in results:
        r["best_overall"] = r["name"] == best_ground and best_ground is not None

    return resp(200, {
        "fetched_at": now.isoformat(timespec="seconds"),
        "timezone": "Asia/Kolkata",
        "source": "Open-Meteo Air Quality API (CAMS modelled forecast, not a ground station)",
        "best_ground": best_ground,
        "grounds": results,
    })
