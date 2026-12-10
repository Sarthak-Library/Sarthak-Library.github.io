#!/usr/bin/env python3
"""SEO checks for the static site.

Run from the repo root:  python3 tools/seo-audit.py
Exits 1 when an error is found. Warnings are printed but do not fail the run.
"""
import glob
import json
import os
import re
import sys
from urllib.parse import unquote

BASE = "https://sarthak-library.github.io"
SKIP_SCHEMES = ("#", "mailto:", "tel:", "data:", "javascript:", "whatsapp:", "sms:", "blob:", "//")

errors, warnings = [], []


def first(pattern, source):
    match = re.search(pattern, source, re.I | re.S)
    return match.group(1).strip() if match else None


def site_files():
    found = set()
    for root, dirs, names in os.walk("."):
        dirs[:] = [d for d in dirs if d not in (".git", "node_modules")]
        for name in names:
            found.add(os.path.normpath(os.path.join(root, name)))
    return found


def local_path(page, url):
    if url.startswith(BASE):
        url = url[len(BASE):] or "/"
    elif url.startswith("http"):
        return None
    path = unquote(url.split("#")[0].split("?")[0])
    if path in ("", "/", "./"):
        return None
    if path.startswith("/"):
        path = path.lstrip("/")
    else:
        path = os.path.join(os.path.dirname(page), path)
    if path.endswith("/"):
        path += "index.html"
    return os.path.normpath(path)


def main():
    pages = sorted(glob.glob("*.html"))
    existing = site_files()
    indexable, titles, descriptions = [], {}, {}

    for page in pages:
        source = open(page, encoding="utf-8", errors="replace").read()
        markup = re.sub(r"<script\b.*?</script>", "", source, flags=re.S)
        robots = first(r'<meta\s+name="robots"\s+content="([^"]*)"', source) or ""
        noindex = "noindex" in robots.lower()

        for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', source, re.S):
            try:
                json.loads(block)
            except ValueError as exc:
                errors.append(f"{page}: invalid JSON-LD ({str(exc)[:60]})")

        for attr, url in re.findall(r'\b(href|src)="([^"]*)"', markup):
            if not url or url.startswith(SKIP_SCHEMES):
                continue
            if url.startswith("http://"):
                warnings.append(f"{page}: insecure link {url[:70]}")
            target = local_path(page, url)
            if target and target not in existing and not os.path.isdir(target):
                errors.append(f"{page}: broken {attr} {url[:70]}")

        for image in re.findall(r"<img\b[^>]*>", markup, re.I):
            if not re.search(r"\balt=", image):
                errors.append(f"{page}: image without alt {image[:70]}")
            if not (re.search(r"\bwidth=", image) and re.search(r"\bheight=", image)):
                warnings.append(f"{page}: image without width/height {image[:70]}")

        if not first(r'<html[^>]*\slang="([^"]*)"', source):
            errors.append(f"{page}: <html> has no lang")

        if noindex:
            continue
        indexable.append(page)

        title = first(r"<title>(.*?)</title>", source)
        description = first(r'<meta\s+name="description"\s+content="([^"]*)"', source)
        canonical = first(r'<link\s+rel="canonical"\s+href="([^"]*)"', source)
        expected = f"{BASE}/" + ("" if page == "index.html" else page)

        if not title:
            errors.append(f"{page}: missing <title>")
        else:
            titles.setdefault(title, []).append(page)
            if not 25 <= len(title) <= 65:
                warnings.append(f"{page}: title is {len(title)} characters")
        if not description:
            errors.append(f"{page}: missing meta description")
        else:
            descriptions.setdefault(description, []).append(page)
            if not 70 <= len(description) <= 165:
                warnings.append(f"{page}: description is {len(description)} characters")
        if canonical != expected:
            errors.append(f"{page}: canonical is {canonical}, expected {expected}")
        if 'name="viewport"' not in source:
            errors.append(f"{page}: missing viewport meta")
        if not first(r'<meta\s+property="og:image"\s+content="([^"]*)"', source):
            warnings.append(f"{page}: missing og:image")

        h1_count = len(re.findall(r"<h1[\s>]", markup, re.I))
        if h1_count != 1:
            errors.append(f"{page}: {h1_count} <h1> elements")
        levels = [int(level) for level in re.findall(r"<h([1-6])[\s>]", markup, re.I)]
        for current, following in zip(levels, levels[1:]):
            if following > current + 1:
                warnings.append(f"{page}: heading jumps from h{current} to h{following}")
                break

    for label, groups in (("title", titles), ("description", descriptions)):
        for shared in groups.values():
            if len(shared) > 1:
                errors.append(f"duplicate {label}: {', '.join(shared)}")

    sitemap = open("sitemap.xml", encoding="utf-8").read() if os.path.exists("sitemap.xml") else ""
    listed = set()
    for url in re.findall(r"<loc>([^<]+)</loc>", sitemap):
        page = url[len(BASE):].lstrip("/") or "index.html"
        listed.add(page)
        if page not in pages:
            errors.append(f"sitemap lists a missing page: {url}")
        elif page not in indexable:
            errors.append(f"sitemap lists a noindex page: {url}")
    for page in indexable:
        if page not in listed:
            errors.append(f"{page}: indexable but not in sitemap.xml")

    for line in warnings:
        print("warning:", line)
    for line in errors:
        print("ERROR:", line)
    print(f"{len(pages)} pages, {len(indexable)} indexable, {len(errors)} errors, {len(warnings)} warnings")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
