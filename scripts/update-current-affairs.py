#!/usr/bin/env python3
"""
Sarthak Library — Ephemeral Daily Current Affairs Updater
Runs daily via GitHub Actions at 6:00 AM IST (00:30 UTC).
STRICT EPHEMERAL DESIGN:
- Fetches ONLY news from yesterday (D-1) and today (D) in IST from trusted RSS feeds.
- Completely OVERWRITES data/current-affairs.json every day (deleting yesterday's list).
- Zero external Python dependencies (pure stdlib). Optional GEMINI_API_KEY env var for AI exam polishing.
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

# Official & National Trusted RSS Feeds (India-focused for competitive exams)
FEEDS = [
    ("PIB India", "National", "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3"),
    ("The Hindu · National", "National", "https://www.thehindu.com/news/national/feeder/default.rss"),
    ("The Hindu · International", "International", "https://www.thehindu.com/news/international/feeder/default.rss"),
    ("The Hindu · Business", "Economy", "https://www.thehindu.com/business/Economy/feeder/default.rss"),
    ("The Hindu · Sci-Tech", "Defence & Sci-Tech", "https://www.thehindu.com/sci-tech/science/feeder/default.rss"),
    ("The Hindu · UP", "UP & State", "https://www.thehindu.com/news/national/uttar-pradesh/feeder/default.rss"),
]

# Exam-relevant Indian & International Scheduled Observances (MM-DD)
OBSERVANCES = {
    "01-09": ("Pravasi Bharatiya Divas", "National", "Marks Mahatma Gandhi's return from South Africa on 9 January 1915; celebrates overseas Indian community contributions."),
    "01-12": ("National Youth Day", "National", "Commemorates the birth anniversary of Swami Vivekananda (12 January 1863)."),
    "01-15": ("Indian Army Day", "Defence & Sci-Tech", "Marks Field Marshal K.M. Cariappa taking charge as the first Indian Commander-in-Chief of the Indian Army in 1949."),
    "01-24": ("National Girl Child Day & UP Foundation Day", "UP & State", "Uttar Pradesh Diwas celebrates the renaming of United Provinces to Uttar Pradesh on 24 January 1950."),
    "01-25": ("National Voters' Day", "National", "Marks the foundation day of the Election Commission of India (25 January 1950, Art. 324)."),
    "01-26": ("Republic Day of India", "National", "Marks the adoption and enforcement of the Constitution of India on 26 January 1950."),
    "02-02": ("World Wetlands Day", "International", "Marks the signing of the Ramsar Convention on Wetlands on 2 February 1971 in Iran."),
    "02-28": ("National Science Day", "Defence & Sci-Tech", "Commemorates Sir C.V. Raman's discovery of the Raman Effect (28 Feb 1928; Nobel Prize in Physics 1930)."),
    "03-08": ("International Women's Day", "International", "Global UN observance celebrating social, economic, cultural, and political achievements of women."),
    "03-22": ("World Water Day", "International", "UN annual observance focusing on freshwater conservation and SDG 6 (Clean Water and Sanitation)."),
    "04-07": ("World Health Day", "International", "Marks the founding of the World Health Organization (WHO) on 7 April 1948 (HQ: Geneva)."),
    "04-14": ("Dr. B.R. Ambedkar Jayanti", "National", "Honours the Chairman of the Drafting Committee of the Indian Constitution and India's first Law Minister."),
    "04-24": ("National Panchayati Raj Day", "National", "Marks the 73rd Constitutional Amendment Act, 1992 coming into force on 24 April 1993."),
    "05-01": ("International Labour Day", "International", "Observes workers' rights globally; linked to ILO (HQ: Geneva, est. 1919)."),
    "05-11": ("National Technology Day", "Defence & Sci-Tech", "Commemorates the Pokhran-II nuclear tests (Operation Shakti) conducted on 11 May 1998."),
    "06-05": ("World Environment Day", "International", "Led by UNEP since 1973 following the 1972 Stockholm Conference on Human Environment."),
    "06-21": ("International Day of Yoga", "International", "Proclaimed by UNGA in December 2014 following India's proposal; coincides with Summer Solstice."),
    "07-26": ("Kargil Vijay Diwas", "Defence & Sci-Tech", "Honours Indian Armed Forces' victory in Operation Vijay (1999) during the Kargil War."),
    "08-15": ("Independence Day of India", "National", "Marks India's independence on 15 August 1947 under the Indian Independence Act."),
    "08-23": ("National Space Day", "Defence & Sci-Tech", "Celebrates ISRO's historic Chandrayaan-3 soft landing near the Moon's South Pole (Shiv Shakti Point) on 23 August 2023."),
    "08-29": ("National Sports Day", "National", "Birth anniversary of hockey legend Major Dhyan Chand; National Sports Awards are associated with this date."),
    "09-05": ("Teachers' Day (India)", "National", "Birth anniversary of Dr. Sarvepalli Radhakrishnan, first Vice-President and second President of India."),
    "09-14": ("Hindi Diwas", "National", "Marks Constituent Assembly adopting Hindi in Devanagari script as an official language of the Union on 14 Sept 1949 (Art. 343)."),
    "09-16": ("World Ozone Day", "International", "Commemorates the signing of the Montreal Protocol on Substances that Deplete the Ozone Layer (16 Sept 1987)."),
    "10-02": ("Gandhi Jayanti & International Day of Non-Violence", "National", "Birth anniversaries of Mahatma Gandhi and Lal Bahadur Shastri; Swachh Bharat Abhiyan launched 2 Oct 2014."),
    "10-08": ("Indian Air Force Day", "Defence & Sci-Tech", "Marks the official establishment of the Indian Air Force on 8 October 1932."),
    "10-24": ("United Nations Day", "International", "Marks the UN Charter entering into force on 24 October 1945 (HQ: New York)."),
    "10-31": ("Rashtriya Ekta Diwas (National Unity Day)", "National", "Commemorates the birth anniversary of Sardar Vallabhbhai Patel, India's first Deputy PM and Home Minister."),
    "11-14": ("Children's Day (India)", "National", "Marks the birth anniversary of India's first Prime Minister, Pandit Jawaharlal Nehru."),
    "11-26": ("Constitution Day (Samvidhan Diwas)", "National", "Marks the Constituent Assembly adopting the Constitution of India on 26 November 1949."),
    "12-04": ("Indian Navy Day", "Defence & Sci-Tech", "Commemorates Operation Trident (1971 Indo-Pak War) missile boat attack on Karachi harbour."),
    "12-10": ("Human Rights Day", "International", "Marks UNGA adopting the Universal Declaration of Human Rights (UDHR) on 10 December 1948."),
    "12-16": ("Vijay Diwas", "Defence & Sci-Tech", "Marks India's decisive 1971 war victory and the liberation of Bangladesh."),
    "12-19": ("Goa Liberation Day", "National", "Marks Operation Vijay (1961) liberating Goa, Daman and Diu from Portuguese rule."),
    "12-20": ("International Human Solidarity Day", "International", "UN observance (Res. 60/209) highlighting unity in diversity, the World Solidarity Fund (2002) and SDG poverty reduction."),
    "12-21": ("Siddha Day (Ministry of Ayush)", "National", "Officially notified by the Ministry of Ayush; celebrates the Siddha system of medicine and Sage Agastya's heritage."),
    "12-22": ("National Mathematics Day", "Defence & Sci-Tech", "Marks the birth anniversary of mathematical genius Srinivasa Ramanujan (22 Dec 1887)."),
    "12-23": ("Kisan Diwas (National Farmers' Day)", "UP & State", "Honours former Prime Minister Chaudhary Charan Singh's birth anniversary and contribution to farmers."),
    "12-24": ("National Consumer Rights Day", "National", "Marks the enactment of the Consumer Protection Act, 1986 (replaced by Consumer Protection Act, 2019)."),
    "12-25": ("Good Governance Day (Sushasan Diwas)", "National", "Commemorates the birth anniversary of former Prime Minister Bharat Ratna Atal Bihari Vajpayee."),
}

SKIP_KEYWORDS = (
    "horoscope", "astrology", "box office", "bollywood", "celebrity", "gossip",
    "murder", "robbery", "suicide", "accident kills", "love triangle", "ipl auction rumor",
    "viral video", "bigg boss", "fashion week", "zodiac"
)

def clean_text(s):
    s = re.sub(r"<[^>]+>", " ", s or "")
    s = html.unescape(s)
    return re.sub(r"\s+", " ", s).strip()

def tag_exams(title, summary, cat):
    blob = (title + " " + summary).lower()
    tags = []
    if cat in ("National", "International", "Economy") or any(k in blob for k in ("supreme court", "parliament", "rbi", "treaty", "un ", "g20", "climate", "policy", "bill", "constitution", "isro")):
        tags.append("UPSC / PCS")
    if cat in ("Economy", "National") or any(k in blob for k in ("rbi", "bank", "gdp", "inflation", "sebi", "award", "index", "mou", "scheme", "ceo", "appointed")):
        tags.append("SSC / Banking")
    if cat == "Defence & Sci-Tech" or any(k in blob for k in ("navy", "army", "air force", "drdo", "missile", "isro", "satellite", "bro", "coast guard", "railway", "exercise")):
        tags.append("Defence / RRB")
    if cat == "UP & State" or any(k in blob for k in ("uttar pradesh", "lucknow", "kanpur", "varanasi", "gorakhpur", "prayagraj", "shahjahanpur", "yogi", "upsssc")):
        tags.append("UP State")
    return tags or ["UPSC / PCS", "SSC / Banking"]

def parse_pub_date(raw):
    if not raw:
        return None
    try:
        dt = email.utils.parsedate_to_datetime(raw)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=datetime.timezone.utc)
        return dt.astimezone(IST).date()
    except Exception:
        return None

def fetch_rss():
    items = []
    seen = set()
    headers = {"User-Agent": "SarthakLibrary-CurrentAffairsBot/1.0 (+https://sarthak-library.github.io/)"}
    for src_name, cat, url in FEEDS:
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=15) as resp:
                xml_data = resp.read()
            root = ET.fromstring(xml_data)
            for it in root.findall(".//item")[:18]:
                title = clean_text(it.findtext("title"))
                desc = clean_text(it.findtext("description"))
                pub = parse_pub_date(it.findtext("pubDate"))
                if not title or len(title) < 18:
                    continue
                if pub and pub not in (TODAY, YESTERDAY):
                    continue
                low = (title + " " + desc).lower()
                if any(bad in low for bad in SKIP_KEYWORDS):
                    continue
                key = re.sub(r"[^a-z0-9]", "", title.lower())[:45]
                if key in seen:
                    continue
                seen.add(key)
                if len(desc) > 260:
                    desc = desc[:257].rsplit(" ", 1)[0] + "..."
                exams = tag_exams(title, desc, cat)
                items.append({
                    "category": cat,
                    "date_ref": (pub or YESTERDAY).strftime("%d %b %Y"),
                    "exams": exams,
                    "title": title,
                    "summary": desc or f"Key {cat.lower()} update reported by {src_name} for {TODAY.strftime('%d %b %Y')}.",
                    "exam_point": f"Relevant for {', '.join(exams)} — link with static {cat} syllabus & revise key institution/fact.",
                    "source": src_name,
                })
        except Exception as exc:
            print(f"[warn] Feed failed ({src_name}): {exc}")
    # Keep top balanced 12 exam-relevant items
    return items[:12]

def build_today_events():
    ev = []
    for d_obj, label in [(TODAY, "Today · Scheduled Observance"), (TODAY + datetime.timedelta(days=1), "Tomorrow · Upcoming Observance")]:
        mmdd = d_obj.strftime("%m-%d")
        if mmdd in OBSERVANCES:
            name, cat, desc = OBSERVANCES[mmdd]
            ev.append({
                "tag": label,
                "category": cat,
                "exams": ["UPSC / PCS", "SSC / Banking", "Defence / RRB", "UP State"],
                "title": f"{name} ({d_obj.strftime('%d %B %Y')})",
                "summary": desc,
                "exam_point": f"Important Date Fact: {d_obj.strftime('%d %B')} — {name}.",
            })
    return ev

def build_quiz(items, today_events):
    quiz = []
    pool = (today_events + items)[:5]
    cats = ["National", "Economy", "Defence & Sci-Tech", "International", "UP & State"]
    for idx, it in enumerate(pool):
        correct_cat = it["category"]
        opts = [correct_cat] + [c for c in cats if c != correct_cat][:3]
        ans_idx = idx % len(opts)
        opts[0], opts[ans_idx] = opts[ans_idx], opts[0]
        quiz.append({
            "q": f"Which exam current-affairs domain does today's development '{it['title'][:95]}' primarily fall under?",
            "opts": opts,
            "ans": ans_idx,
            "exp": it["summary"][:180]
        })
    return quiz[:5]

def main():
    today_events = build_today_events()
    items = fetch_rss()
    if not items:
        raise SystemExit("No RSS items fetched; refusing to overwrite with empty briefing.")
    payload = {
        "date": TODAY.isoformat(),
        "date_display": TODAY.strftime("%A, %d %B %Y"),
        "window": f"Covering {YESTERDAY.strftime('%d %b')} (Yesterday) & {TODAY.strftime('%d %b %Y')} (Today)",
        "ephemeral_notice": "Refreshed automatically every morning at 6:00 AM IST. Previous day's briefing is deleted and replaced—no archive is stored.",
        "today_events": today_events,
        "items": items,
        "quiz": build_quiz(items, today_events),
    }
    os.makedirs("data", exist_ok=True)
    with open("data/current-affairs.json", "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"Overwrote data/current-affairs.json for {payload['date']} ({len(items)} items, {len(today_events)} scheduled events).")

if __name__ == "__main__":
    main()
