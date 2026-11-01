#!/usr/bin/env python3
"""Import a standalone HTML article into a Hugo page bundle.

Splits the page into the bundle's index.html body, article.css, and article.js,
dropping the draft-only parts the source generator emits (author notes, the
"Draft built" footer) and the leading <h1> (the layout renders the title).
An existing index.html keeps its front matter, so dates and errata survive a
re-import.

Usage:
  python3 scripts/import_article.py SOURCE.html content/posts/<slug>
"""

import re
import sys
from pathlib import Path


def one(pattern: str, text: str, what: str) -> re.Match:
    matches = list(re.finditer(pattern, text, re.S))
    if len(matches) != 1:
        sys.exit(f"expected exactly one {what}, found {len(matches)}")
    return matches[0]


def drop_divs(html: str, open_tag: str) -> tuple[str, int]:
    """Remove every <div ...> starting with open_tag, including nested divs."""
    count = 0
    while (start := html.find(open_tag)) != -1:
        depth, pos = 0, start
        for m in re.compile(r"<div\b|</div>").finditer(html, start):
            depth += 1 if m.group() == "<div" else -1
            if depth == 0:
                pos = m.end()
                break
        else:
            sys.exit(f"unbalanced {open_tag}")
        html = html[:start] + html[pos:]
        count += 1
    return html, count


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    src, bundle = Path(sys.argv[1]), Path(sys.argv[2])
    page = src.read_text()

    css = one(r"<style>\n(.*?)\n</style>", page, "<style> block").group(1)
    js = one(r"<script>\n(.*?)\n</script>", page, "<script> block").group(1)
    body = one(r"<body>\n(.*?)\n<script>", page, "<body>").group(1)

    title = one(r'<h1 id="sec-intro">(.*?)</h1>\n?', body, "title <h1>")
    body = body[: title.start()] + body[title.end() :]
    body = re.sub(r'<p class="foot">Draft built .*?</p>\n?', "", body)
    body, notes = drop_divs(body, '<div class="notes">')
    for tag in ("<html", "<head", "<body", "<style", "<script"):
        if tag in body:
            sys.exit(f"unexpected {tag} left in article body")

    index = bundle / "index.html"
    if index.exists():
        front = one(r"\A---\n.*?\n---\n", index.read_text(), "front matter").group()
    else:
        sys.exit(f"{index} does not exist; create it with front matter first")
    if f'title: "{title.group(1)}"' not in front:
        print(f"warning: source title {title.group(1)!r} differs from front matter")

    index.write_text(front + body + "\n")
    (bundle / "article.css").write_text(css + "\n")
    (bundle / "article.js").write_text(js + "\n")
    print(f"Imported {src} -> {bundle} (dropped {notes} author-notes blocks)")


if __name__ == "__main__":
    main()
