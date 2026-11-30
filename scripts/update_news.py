#!/usr/bin/env python3
"""Hent, kategorisér og skriv nyhedsoverskrifter fra Morgenbriefs RSS-kilder."""

from __future__ import annotations

import argparse
import html
import json
import re
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from typing import Any


FEEDS = [
    ("DR", "https://www.dr.dk/nyheder/service/feeds/allenyheder"),
    ("Børsen", "https://borsen.dk/rss?feeder_proxy=1"),
    ("Version2", "https://www.version2.dk/rss"),
]
KEYWORDS = {
    "økonomi": [
        "økonomi", "økonomisk", "finans", "rente", "inflation", "bnp", "konjunktur",
        "regnskab", "aktie", "børs", "investering", "skat", "bank", "aktiemarked", "finansmarked", "valuta",
        "virksomhed", "erhverv", "budget", "forbrug", "arbejdsløshed", "eksport", "import",
    ],
    "ledelse": [
        "ledelse", "direktør", "topchef", "bestyrelse", "ceo", "chef", "administrerende",
        "ansættelse", "fyring", "fyrer", "strategi", "arbejdsplads", "iværksætter", "fusion",
        "overtagelse", "ledelsesstil", "arbejdsgiver", " medarbejder ",
    ],
    "teknik": [
        "teknologi", "teknisk", "kunstig intelligens", " ai ", "software", "hardware", "digital",
        "cyber", "it-", "chip", "robot", "databrud", "datacenter", "app", "internet", "programmering", "computer",
        "elektronik", "tele", "version2", "tech", "open source", "sikkerhedshul",
    ],
    "samfund": [
        "politik", "samfund", "folketing", "regering", "kommune", "region", "valg", "borger",
        "skole", "uddannelse", "sundhed", "klima", "miljø", "politi", "krig", "forsvar", "europa",
        "danmark", "domstol", "kultur", "familie", "vejr", "dr.dk",
    ],
}


def clean_text(value: str) -> str:
    value = re.sub(r"(?is)<(script|style).*?>.*?</\1>", " ", value or "")
    value = re.sub(r"(?s)<[^>]+>", " ", value)
    return re.sub(r"\s+", " ", html.unescape(value)).strip()


def local_name(tag: str) -> str:
    return tag.rsplit("}", 1)[-1].lower()


def child_text(element: ET.Element, names: set[str]) -> str:
    for child in element.iter():
        if child is element:
            continue
        if local_name(child.tag) in names and child.text:
            value = child.text.strip()
            if value:
                return value
    return ""


def entry_link(element: ET.Element) -> str:
    for child in element.iter():
        if local_name(child.tag) != "link":
            continue
        href = child.attrib.get("href", "").strip()
        rel = child.attrib.get("rel", "alternate")
        if href and rel in {"alternate", ""}:
            return href
        if child.text and child.text.strip():
            return child.text.strip()
    return child_text(element, {"guid", "id"})


def parse_date(raw: str) -> str | None:
    if not raw:
        return None
    try:
        value = parsedate_to_datetime(raw)
    except (TypeError, ValueError, OverflowError):
        try:
            value = datetime.fromisoformat(raw.replace("Z", "+00:00"))
        except (TypeError, ValueError, OverflowError):
            return None
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def categorize(title: str, summary: str) -> str:
    text = f" {clean_text(title).casefold()} {clean_text(summary).casefold()} "
    scores = {
        category: sum(
            len(re.findall(
                r"(?<!\w)" + re.escape(term.strip().casefold()) + (r"(?!\w)" if len(term.strip()) <= 3 else ""),
                text,
            ))
            for term in terms
        )
        for category, terms in KEYWORDS.items()
    }
    # Ord matches som hele ord, så fx et julemarked ikke tæller som finansmarked.
    if max(scores.values(), default=0) == 0:
        return "samfund"
    return max(KEYWORDS, key=lambda category: scores[category])


def parse_feed(payload: bytes, source: str) -> list[dict[str, Any]]:
    root = ET.fromstring(payload)
    entries = [node for node in root.iter() if local_name(node.tag) in {"item", "entry"}]
    articles: list[dict[str, Any]] = []
    for entry in entries:
        title = clean_text(child_text(entry, {"title"}))
        url = entry_link(entry)
        if not title or not url.startswith(("https://", "http://")):
            continue
        summary = clean_text(child_text(entry, {"description", "summary", "encoded", "content"}))[:600]
        raw_date = child_text(entry, {"pubdate", "published", "updated", "date"})
        published_at = parse_date(raw_date)
        articles.append({
            "title": title[:300],
            "url": url,
            "source": source,
            "published_at": published_at,
            "summary": summary,
            "category": categorize(title, summary),
        })
    return articles


def fetch_feed(name: str, url: str) -> list[dict[str, Any]]:
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Morgenbrief RSS bot/1.0 (+https://github.com/basthvi/Hjemmeside)",
            "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
        },
    )
    with urllib.request.urlopen(request, timeout=25) as response:
        if response.status < 200 or response.status >= 300:
            raise RuntimeError(f"HTTP {response.status}")
        return parse_feed(response.read(), name)


def update(output: Path) -> int:
    now = datetime.now(timezone.utc)
    cutoff = now - timedelta(days=3)
    successful: list[str] = []
    failures: list[str] = []
    articles: list[dict[str, Any]] = []

    for name, url in FEEDS:
        try:
            feed_items = fetch_feed(name, url)
            successful.append(name)
            for item in feed_items:
                published = item["published_at"]
                if published:
                    try:
                        timestamp = datetime.fromisoformat(published.replace("Z", "+00:00"))
                    except ValueError:
                        timestamp = None
                    if timestamp and timestamp < cutoff:
                        continue
                articles.append(item)
        except (urllib.error.URLError, TimeoutError, ET.ParseError, RuntimeError, OSError) as error:
            print(f"{name}: kunne ikke hentes: {error}", file=sys.stderr)
            failures.append(name)

    unique: dict[str, dict[str, Any]] = {}
    for article in articles:
        key = article["url"].rstrip("/").casefold() or article["title"].casefold()
        if key not in unique:
            unique[key] = article
    items = list(unique.values())
    items.sort(key=lambda item: item["published_at"] or "", reverse=True)
    payload = {
        "generated_at": now.isoformat(timespec="seconds").replace("+00:00", "Z"),
        "sources_ok": successful,
        "source_errors": failures,
        "items": items[:150],
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Skrev {len(payload['items'])} overskrifter fra {len(successful)} af {len(FEEDS)} kilder til {output}.")
    # Skriv også kildefejlene, hvis alle feeds midlertidigt er nede, så webappen
    # kan vise en dansk fejlbesked i stedet for at bruge direkte RSS-kald.
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parents[1] / "data" / "nyheder.json")
    args = parser.parse_args()
    return update(args.output)


if __name__ == "__main__":
    raise SystemExit(main())
