#!/usr/bin/env python3
"""Static checks for fedora-handbook.html. Standard library only.

Run from anywhere: python3 .github/scripts/check_handbook.py
Exits 1 and lists every failed check; changes nothing in the repository.
"""
import collections
import re
import subprocess
import sys
import tempfile
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HANDBOOK = ROOT / "fedora-handbook.html"
src = HANDBOOK.read_text(encoding="utf-8")
readme = (ROOT / "README.md").read_text(encoding="utf-8")
index = (ROOT / "index.html").read_text(encoding="utf-8")

failures = []


def check(ok, message):
    if not ok:
        failures.append(message)


class Handbook(HTMLParser):
    """Collects ids, links, chapters, topics and command blocks."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids, self.hrefs, self.labelledby = [], [], []
        self.external_loads, self.table_labels = [], []
        self.chapters = []      # {"id", "topics": [static id or None]}
        self.commands = []      # {"title", "copy_label", "code"}
        self._capture = None    # (kind, [text])
        self._command = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        classes = (a.get("class") or "").split()
        if a.get("id"):
            self.ids.append(a["id"])
        if tag == "a" and a.get("href"):
            self.hrefs.append(a["href"])
        if a.get("aria-labelledby"):
            self.labelledby.append(a["aria-labelledby"])
        if tag in ("script", "img", "iframe", "audio", "video", "source") and a.get("src"):
            self.external_loads.append(f"<{tag} src={a['src']}>")
        if tag == "link" and not (a.get("rel") == "icon" and a.get("href") == "data:,"):
            self.external_loads.append(f"<link href={a.get('href')}>")
        if tag == "section" and "chapter" in classes:
            self.chapters.append({"id": a.get("id"), "topics": []})
        if tag == "div" and classes == ["topic"] and self.chapters:
            self.chapters[-1]["topics"].append(a.get("id"))
        if tag == "div" and "table-wrap" in classes:
            self.table_labels.append(a.get("aria-label"))
        if tag == "div" and classes[:1] == ["command"] and "command" in classes:
            self._command = {"title": None, "copy_label": None, "code": None}
            self.commands.append(self._command)
        if self._command is not None:
            if tag == "span" and "command-title" in classes:
                self._capture = ("title", [])
            elif tag == "button" and "copy" in classes:
                self._command["copy_label"] = a.get("aria-label")
            elif tag == "code" and self._command["code"] is None and self._in_pre:
                self._capture = ("code", [])
        self._in_pre = tag == "pre" or (tag == "code" and getattr(self, "_in_pre", False))

    def handle_endtag(self, tag):
        if self._capture and tag in ("span", "code"):
            kind, parts = self._capture
            if (kind, tag) in (("title", "span"), ("code", "code")):
                self._command[kind] = "".join(parts)
                self._capture = None
        if tag == "pre":
            self._in_pre = False

    def handle_data(self, data):
        if self._capture:
            self._capture[1].append(data)


doc = Handbook()
doc.feed(src)

# ---- structure and counts ------------------------------------------------
n_chapters, n_commands = len(doc.chapters), len(doc.commands)
check(n_chapters > 0 and n_commands > 0, "no chapters or command blocks found")
check(src.count("<pre") == n_commands, f"<pre> count {src.count('<pre')} != command blocks {n_commands}")
for i, cmd in enumerate(doc.commands, 1):
    check(cmd["title"], f"command #{i}: missing title")
    check(cmd["code"], f"command #{i} ({cmd['title']}): missing code")
    check(cmd["copy_label"] == f"คัดลอก: {cmd['title']}",
          f"command #{i}: copy button label {cmd['copy_label']!r} does not match title {cmd['title']!r}")

kickers = re.findall(r"CHAPTER (\d+) / (\d+)", src)
check([int(a) for a, _ in kickers] == list(range(1, n_chapters + 1)),
      f"chapter kickers are not 1..{n_chapters} in order")
check(all(int(b) == n_chapters for _, b in kickers), f"a chapter kicker does not say '/ {n_chapters}'")
m = re.search(r"DOCUMENTATION / (\d+) CHAPTERS", src)
check(m and int(m.group(1)) == n_chapters, f"sidebar chapter count != {n_chapters}")
check(len(re.findall(r'data-nav="', src)) == n_chapters, f"sidebar links != {n_chapters}")

claimed = re.search(r"Handbook v([\d.]+) · (\d+) บท · (\d+) ชุดคำสั่ง", src)
check(claimed, "cheat sheet baseline line 'Handbook vX · N บท · M ชุดคำสั่ง' not found")
if claimed:
    check(int(claimed.group(2)) == n_chapters, f"cheat sheet claims {claimed.group(2)} chapters, found {n_chapters}")
    check(int(claimed.group(3)) == n_commands, f"cheat sheet claims {claimed.group(3)} command sets, found {n_commands}")
rd = re.search(r"ครอบคลุม (\d+) บท และ (\d+) ชุดคำสั่ง", readme)
check(rd and (int(rd.group(1)), int(rd.group(2))) == (n_chapters, n_commands),
      f"README chapter/command counts do not match {n_chapters}/{n_commands}")

# ---- version consistency -------------------------------------------------
versions = {
    "title": re.search(r"<title>[^<]*· v([\d.]+)</title>", src),
    "sidebar": re.search(r"HANDBOOK v([\d.]+)<", src),
    "hero": re.search(r"ฉบับ v([\d.]+) ·", src),
    "cheat sheet": claimed,
    "footer": re.search(r"Fedora Workstation Handbook · v([\d.]+) · Single-file HTML", src),
    "README": re.search(r"ฉบับ \*\*v([\d.]+)\*\*", readme),
}
found = {k: (v.group(1) if v else None) for k, v in versions.items()}
check(None not in found.values() and len(set(found.values())) == 1, f"version strings differ: {found}")
changelog = re.findall(r"<tr><td>(\d+\.\d+\.\d+)(?: ·[^<]*)?</td>", src)
check(changelog and changelog[-1] == found["title"],
      f"last changelog row {changelog[-1] if changelog else None} != handbook version {found['title']}")

# ---- ids, links, labels --------------------------------------------------
dupes = [k for k, v in collections.Counter(doc.ids).items() if v > 1]
check(not dupes, f"duplicate ids: {dupes}")
ids = set(doc.ids)
topic_counts = {c["id"]: len(c["topics"]) for c in doc.chapters}
for chapter in doc.chapters:
    for pos, static_id in enumerate(chapter["topics"], 1):
        # The page script assigns '<chapter>-topic-<n>' by position, so a static id must agree.
        check(static_id in (None, f"{chapter['id']}-topic-{pos}"),
              f"topic id {static_id!r} is at position {pos} of chapter {chapter['id']!r}")
for href in doc.hrefs:
    if not href.startswith("#"):
        continue
    target = href[1:]
    generated = re.fullmatch(r"(.+)-topic-(\d+)", target)
    ok = target in ids or (generated and 1 <= int(generated.group(2)) <= topic_counts.get(generated.group(1), 0))
    check(ok, f"internal link {href} has no target")
for target in doc.labelledby:
    check(target in ids, f"aria-labelledby={target} has no target")
check(None not in doc.table_labels and len(set(doc.table_labels)) == len(doc.table_labels),
      "table regions need unique aria-labels")
check(not doc.external_loads, f"page must stay self-contained, found: {doc.external_loads}")
check("fedora-handbook.html" in index, "index.html does not point to fedora-handbook.html")

# ---- skill list in the page vs the list the strict script expects --------
grid = re.search(r'<div class="skill-grid">(.*?)</div>', src, re.S)
expected = re.search(r'expected = set\("""(.*?)"""', src, re.S)
if grid and expected:
    shown = re.findall(r"<span>([^<]+)</span>", grid.group(1))
    wanted = expected.group(1).split()
    check(len(shown) == len(set(shown)), "skill grid lists a skill twice")
    check(set(shown) == set(wanted), f"skill grid and strict script differ: {sorted(set(shown) ^ set(wanted))}")
else:
    check(False, "skill grid or the strict script's expected list not found")

# ---- every command block must parse as Bash ------------------------------
with tempfile.TemporaryDirectory() as tmp:
    for i, cmd in enumerate(doc.commands, 1):
        path = Path(tmp) / f"{i:03d}.sh"
        path.write_text((cmd["code"] or "") + "\n", encoding="utf-8")
        result = subprocess.run(["bash", "-n", str(path)], capture_output=True, text=True)
        check(result.returncode == 0, f"bash -n failed for command #{i} ({cmd['title']}): {result.stderr.strip()}")

if failures:
    print(f"FAILED {len(failures)} check(s):")
    for item in failures:
        print(f"  - {item}")
    sys.exit(1)
print(f"OK: v{found['title']}, {n_chapters} chapters, {n_commands} command sets, "
      f"{sum(topic_counts.values())} topics, {len(doc.ids)} ids")
