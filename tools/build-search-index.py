#!/usr/bin/env python3
"""Regenerate the article search index: python3 tools/build-search-index.py

Run after adding, editing, or removing articles, then commit articles/search-index.json.
Uses only the Python standard library. --check verifies that the index is current.
"""
import argparse
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote, unquote

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "articles" / "search-index.json"
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link",
        "meta", "param", "source", "track", "wbr"}
INLINE = {"a", "abbr", "b", "bdi", "bdo", "cite", "code", "data", "dfn", "em",
          "i", "kbd", "mark", "q", "s", "samp", "small", "span", "strong",
          "sub", "sup", "time", "u", "var"}


class Node:
    def __init__(self, tag="", attrs=()):
        self.tag = tag
        self.attrs = dict(attrs)
        self.children = []

    @property
    def classes(self):
        return set((self.attrs.get("class") or "").split())

    def find_all(self, predicate):
        result = []
        for child in self.children:
            if isinstance(child, Node):
                if predicate(child):
                    result.append(child)
                result.extend(child.find_all(predicate))
        return result

    def first(self, predicate):
        found = self.find_all(predicate)
        return found[0] if found else None

    def text(self, skip=None):
        parts = []

        def walk(node):
            for child in node.children:
                if isinstance(child, str):
                    parts.append(child)
                else:
                    if child.tag in {"script", "style", "noscript", "template"}:
                        continue
                    if skip and skip(child):
                        continue
                    boundary = child.tag not in INLINE
                    if boundary:
                        parts.append(" ")
                    walk(child)
                    if boundary:
                        parts.append(" ")

        walk(self)
        return clean("".join(parts))


class Parser(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.root = Node()
        self.stack = [self.root]
        self.feed(source)
        self.close()

    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs)
        self.stack[-1].children.append(node)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1].children.append(Node(tag, attrs))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        self.stack[-1].children.append(data)


def clean(value):
    return re.sub(r"\s+", " ", value or "").strip()


def tag(name):
    return lambda node: node.tag == name


def cls(name):
    return lambda node: name in node.classes


def text_of(node):
    return node.text() if node is not None else ""


def build():
    listing = Parser((ROOT / "articles" / "index.html").read_text(encoding="utf-8")).root
    cards = {}
    for group in listing.find_all(cls("cat-group")):
        category = text_of(group.first(tag("h2")))
        for card in group.find_all(cls("post-card")):
            heading = card.first(tag("h3")) or card.first(tag("h2"))
            link = heading.first(tag("a")) if heading else None
            if link is None:
                continue
            url = unquote(link.attrs.get("href", ""))
            paragraphs = [p for p in card.find_all(tag("p")) if p.first(tag("a")) is None]
            cards[url] = {
                "title": text_of(link),
                "excerpt": text_of(paragraphs[0]) if paragraphs else "",
                "category": text_of(card.first(cls("cat-badge"))) or category,
            }

    entries = {}
    for path in sorted((ROOT / "articles").glob("*/index.html")):
        doc = Parser(path.read_text(encoding="utf-8")).root
        metas = doc.find_all(tag("meta"))

        def meta(name):
            values = []
            for m in metas:
                key = (m.attrs.get("name") or m.attrs.get("property") or "").lower()
                if key == name and m.attrs.get("content"):
                    values.append(clean(m.attrs["content"]))
            return values

        if any("noindex" in v.lower() for v in meta("robots")):
            continue
        if any((m.attrs.get("http-equiv") or "").lower() == "refresh" for m in metas):
            continue

        url = "/articles/" + path.parent.name + "/"
        card = cards.get(url, {})
        article = doc.first(lambda n: n.tag == "article" and "post" in n.classes)
        article = article or doc.first(tag("article")) or doc.first(tag("main"))
        if article is None:
            raise ValueError("No article content in " + str(path))

        tags = []
        section = ""

        def add_tags(value):
            if isinstance(value, str):
                for item in re.split(r"[,，、]", value):
                    item = clean(item)
                    if item and item not in tags:
                        tags.append(item)
            elif isinstance(value, list):
                for item in value:
                    add_tags(item)

        for value in meta("keywords") + meta("article:tag"):
            add_tags(value)

        def walk_json(data):
            nonlocal section
            if isinstance(data, dict):
                add_tags(data.get("keywords", []))
                if isinstance(data.get("articleSection"), str):
                    section = data["articleSection"]
                for value in data.values():
                    if isinstance(value, (dict, list)):
                        walk_json(value)
            elif isinstance(data, list):
                for value in data:
                    walk_json(value)

        for script in doc.find_all(lambda n: n.tag == "script" and n.attrs.get("type") == "application/ld+json"):
            raw = "".join(c for c in script.children if isinstance(c, str))
            try:
                walk_json(json.loads(raw))
            except json.JSONDecodeError as error:
                raise ValueError("Invalid JSON-LD in " + str(path)) from error

        excluded = {"post-meta", "related", "post-cta-line", "tutor-cta", "cat-badge"}
        body = article.text(skip=lambda n: bool(n.classes & excluded)
                            or n.tag in {"h1", "nav", "footer", "button", "form"})
        title = text_of(article.first(tag("h1"))) or card.get("title") or text_of(doc.first(tag("title")))
        entry = {
            "title": title,
            "excerpt": card.get("excerpt") or next(iter(meta("description")), ""),
            "category": card.get("category") or text_of(article.first(cls("cat-badge"))) or section,
            "tags": tags,
            "url": quote(url, safe="/-._~"),
            "content": body,
        }
        description = next(iter(meta("description")), "")
        if description and description != entry["excerpt"]:
            entry["description"] = description
        entries[url] = entry

    missing = set(cards) - set(entries)
    if missing:
        print("Note: listed articles not indexed: " + ", ".join(sorted(missing)), file=sys.stderr)
    ordered = [entries[url] for url in cards if url in entries]
    ordered += [entry for url, entry in entries.items() if url not in cards]
    return json.dumps(ordered, ensure_ascii=False, separators=(",", ":")) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="fail if the generated index is out of date")
    args = parser.parse_args()
    content = build()
    if args.check:
        if not OUTPUT.exists() or OUTPUT.read_text(encoding="utf-8") != content:
            print("Search index is out of date. Run: python3 tools/build-search-index.py", file=sys.stderr)
            return 1
        print("Search index is up to date.")
        return 0
    OUTPUT.write_text(content, encoding="utf-8")
    print("Wrote %d articles to %s (%d bytes)" % (
        len(json.loads(content)), OUTPUT.relative_to(ROOT), len(content.encode("utf-8"))))
    return 0


if __name__ == "__main__":
    sys.exit(main())
