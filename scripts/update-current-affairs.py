#!/usr/bin/env python3
"""
Sarthak Library — Ephemeral Daily Current Affairs Updater (Strict Exam-Worthy Filter)
Runs daily at 6:00 AM IST (00:30 UTC) via GitHub Actions.
- Fetches ONLY yesterday (D-1) and today (D) items in IST from reliable feeds.
- Strictly REJECTS accidents, crimes, deaths, fires, protests, local politics, gossip & entertainment.
- Strictly REQUIRES positive exam-worthy signals (policies, treaties, summits, RBI/economy,
  ISRO/NASA/tech, new species/GI tags, sports titles/records, awards, military exercises, appointments).
- Organizes cleanly into 7 World & India sections (NO exam-name labels).
- Completely OVERWRITES data/current-affairs.json every day (deleting yesterday; zero archive).
"""
import datetime
import email.utils
import html
import json
import os
import re
import urllib.request
import xml.etree.ElementTree as ET

IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
NOW_IST = datetime.datetime.now(IST)
TODAY = NOW_IST.date()
YESTERDAY = TODAY - datetime.timedelta(days=1)

SECTIONS = [
    "National",
    "International",
    "Tech & Space",
    "Sports",
    "Awards",
    "Military Exercises",
    "Other Important",
]

FEEDS = [
    ("PIB India", "National", "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3"),
    ("The Hindu", "National", "https://www.thehindu.com/news/national/feeder/default.rss"),
    ("BBC World", "International", "https://feeds.bbci.co.uk/news/world/rss.xml"),
    ("The Hindu International", "International", "https://www.thehindu.com/news/international/feeder/default.rss"),
    ("The Hindu Tech", "Tech & Space", "https://www.thehindu.com/sci-tech/technology/feeder/default.rss"),
    ("NASA Breaking News", "Tech & Space", "https://www.nasa.gov/rss/dyn/breaking_news.rss"),
    ("BBC Sport", "Sports", "https://feeds.bbci.co.uk/sport/rss.xml"),
    ("The Hindu Sport", "Sports", "https://www.thehindu.com/sport/feeder/default.rss"),
    ("The Hindu Economy", "Other Important", "https://www.thehindu.com/business/Economy/feeder/default.rss"),
    ("The Hindu Science", "Other Important", "https://www.thehindu.com/sci-tech/science/feeder/default.rss"),
    ("Indian Express India", "National", "https://indianexpress.com/section/india/feed/"),
    ("Indian Express World", "International", "https://indianexpress.com/section/world/feed/"),
    ("Indian Express Tech", "Tech & Space", "https://indianexpress.com/section/technology/feed/"),
    ("Indian Express Sports", "Sports", "https://indianexpress.com/section/sports/feed/"),
    ("Indian Express Business", "Other Important", "https://indianexpress.com/section/business/feed/"),
]

# STRICT NOISE BLOCKLIST: Accidents, crimes, tragedies, political squabbles, gossip, weather mishaps
REJECT_PATTERNS = re.compile(
    r"\b("
    r"accident|crash|collision|derail|drown|drowned|fire breaks out|blaze|explosion|blast|tragedy|"
    r"death toll|killed|dead|bodies recovered|injured|missing after|collapse|landslide kills|flood kills|"
    r"murder|killed by|shot dead|stabbed|rape|assault|robbery|theft|burglary|scam arrest|arrested|jailed|"
    r"fir registered|bail plea|custody|suicide|lynch|gangster|smuggling|drug bust|narcotics|police nab|"
    r"jibe|slams|hits back|takes a dig|political row|rift deepens|rally|election campaign|seat sharing|"
    r"bollywood|hollywood|box office|celebrity|actor|actress|bigg boss|fashion week|horoscope|astrology|"
    r"zodiac|viral video|instagram post|meme|dating|wedding|divorce|sponsored|opinion:|editorial:|letters"
    r")\b",
    re.I,
)

# POSITIVE EXAM-WORTHY GATE: Item MUST match at least one high-signal factual/institutional keyword
EXAM_WORTHY_PATTERNS = re.compile(
    r"\b("
    r"bill|act|parliament|supreme court|high court|collegium|constitution|amendment|cabinet|ministry|"
    r"scheme|yojana|mission|policy|framework|taxonomy|roadmap|budget|gazette|notification|commission|"
    r"rbi|sebi|nabard|niti aayog|isro|drdo|nasa|esa|spacex|csir|icar|icmr|bro|icg|dmrc|cpse|psu|"
    r"summit|g20|g7|brics|sco|quad|asean|bimstec|un |united nations|unesco|who|wto|imf|world bank|eu |"
    r"treaty|agreement|pact|mou|bilateral|diplomatic|presidency|declaration|fdi|gdp|inflation|export|trade deal|"
    r"satellite|launch|orbit|lunar|mars|gaganyaan|navic|semiconductor|semicon|quantum|ai |artificial intelligence|"
    r"supercomputer|data centre|genome|vaccine|species|discovered|biodiversity|ramsar|tiger reserve|wildlife|gi tag|climate|net zero|"
    r"exercise|drill|naval|submarine|missile|frigate|destroyer|vessel|induct|commissioned|defence|air force|army|navy|"
    r"award|prize|honour|honor|nobel|padma|jnanpith|booker|pulitzer|ratna|laureate|medalist|elevated to schedule|"
    r"champion|championship|world cup|intercontinental cup|olympic|asian games|commonwealth|grand slam|"
    r"century|test ton|runs|record|overtakes|defeats|wins title|gold medal|silver medal|bronze medal|trophy|bcci|fifa|icc|"
    r"appointed|reappointed|elected|sworn in|takes charge|ceo|governor|chief justice|chairman|index|ranking|report|book|authored|"
    r"day observed|liberation day|solidarity day|national day|international day"
    r")\b",
    re.I,
)

def clean(s):
    s = re.sub(r"<[^>]+>", " ", s or "")
    return re.sub(r"\s+", " ", html.unescape(s)).strip()

def parse_date(raw):
    if not raw:
        return None
    try:
        dt = email.utils.parsedate_to_datetime(raw)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=datetime.timezone.utc)
        return dt.astimezone(IST).date()
    except Exception:
        return None

def classify_section(title, summary, default_sec):
    low = (title + " " + summary).lower()
    if any(k in low for k in ("military exercise", "joint exercise", "naval exercise", "air exercise", "hadr exercise", "submarine rescue", "tiger triumph", "surya kiran", "yudh abhyas", "malabar", "mitra shakti", "cyberex", "counter-drone drill", "war game")):
        return "Military Exercises"
    if any(k in low for k in ("award", "prize", "honour", "honor", "nobel", "padma", "jnanpith", "oscar", "booker", "pulitzer", "ratna", "laureate", "felicitated", "conferred", "schedule 'a' cpse")):
        return "Awards"
    if any(k in low for k in ("isro", "nasa", "spacex", "satellite", "gaganyaan", "navic", "rocket", "orbit", "semicon", "semiconductor", "quantum", "data centre", "genome", "artificial intelligence", "telescope", "lunar", "mars")):
        return "Tech & Space"
    return default_sec

def is_exam_worthy(title, desc):
    blob = f"{title} {desc}"
    if REJECT_PATTERNS.search(blob):
        return False
    return bool(EXAM_WORTHY_PATTERNS.search(blob))

def fetch_all():
    buckets = {s: [] for s in SECTIONS}
    seen = set()
    headers = {"User-Agent": "SarthakLibrary-WorldNewsBot/2.1 (+https://sarthak-library.github.io/)"}
    for src_name, default_sec, url in FEEDS:
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=15) as resp:
                xml_data = resp.read()
            root = ET.fromstring(xml_data)
            for it in root.findall(".//item")[:40]:
                title = clean(it.findtext("title"))
                desc = clean(it.findtext("description"))
                link = (it.findtext("link") or "").strip()
                pub = parse_date(it.findtext("pubDate"))
                if not title or len(title) < 18:
                    continue
                if pub and pub not in (TODAY, YESTERDAY):
                    continue
                if not is_exam_worthy(title, desc):
                    continue
                key = re.sub(r"[^a-z0-9]", "", title.lower())[:45]
                if key in seen:
                    continue
                seen.add(key)
                if len(desc) > 260:
                    desc = desc[:257].rsplit(" ", 1)[0] + "..."
                sec = classify_section(title, desc, default_sec)
                if len(buckets[sec]) < 10:
                    buckets[sec].append({
                        "section": sec,
                        "date_ref": (pub or YESTERDAY).strftime("%d %b %Y"),
                        "title": title,
                        "summary": desc or f"Verified {sec.lower()} development reported by {src_name}.",
                        "source": src_name,
                        "source_url": link if link.startswith("https://") else "",
                    })
        except Exception as exc:
            print(f"[warn] Feed failed ({src_name}): {exc}")

    combined = []
    for s in SECTIONS:
        combined.extend(buckets[s])
    return combined

def main():
    items = fetch_all()
    if len(items) < 4:
        raise SystemExit("Too few exam-worthy RSS items fetched; refusing to overwrite.")
    payload = {
        "date": TODAY.isoformat(),
        "date_display": TODAY.strftime("%A, %d %B %Y"),
        "window": f"Strictly exam-worthy developments from {YESTERDAY.strftime('%d %B')}–{TODAY.strftime('%d %B %Y')} (IST) — zero accidents, crime, or political noise",
        "ephemeral_notice": "Refreshed automatically every morning at 6:00 AM IST. Yesterday's briefing is deleted and replaced—no archive is stored.",
        "sections": SECTIONS,
        "items": items,
    }
    os.makedirs("data", exist_ok=True)
    with open("data/current-affairs.json", "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"Overwrote data/current-affairs.json for {payload['date']} ({len(items)} strictly exam-worthy sourced items).")

if __name__ == "__main__":
    main()
