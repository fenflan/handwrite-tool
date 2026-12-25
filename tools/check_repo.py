#!/usr/bin/env python3
"""Consistency checks: README / LICENSE claims vs. actual repo files.

Guards against the README drifting out of sync with fonts/ and licenses/
(e.g. claiming no fonts are bundled while fonts/ ships six OFL fonts).
Zero dependencies; run from anywhere: python3 tools/check_repo.py
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
errors = []


def check(cond, msg):
    if not cond:
        errors.append(msg)


def read(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
        return f.read()


readme = read("README.md")
license_text = read("LICENSE")
index = read("index.html")

fonts = sorted(os.listdir(os.path.join(ROOT, "fonts")))
licenses = sorted(os.listdir(os.path.join(ROOT, "licenses")))

# Every @font-face source in index.html exists, and every bundled font is used.
referenced = sorted(re.findall(r'url\("fonts/([^"]+)"\)', index))
check(referenced == fonts,
      f"index.html @font-face files {referenced} != fonts/ contents {fonts}")

# One OFL license text per bundled font, each actually OFL 1.1.
check(len(licenses) == len(fonts),
      f"{len(licenses)} license texts for {len(fonts)} fonts")
for name in licenses:
    text = read(os.path.join("licenses", name))
    check("SIL Open Font License, Version 1.1" in text,
          f"licenses/{name} is not an OFL 1.1 text")
    check(name in readme, f"licenses/{name} not mentioned in README")

# README lists every bundled font file with its real size (decimal MB, 2dp).
for name in fonts:
    size_mb = os.path.getsize(os.path.join(ROOT, "fonts", name)) / 1e6
    check(name in readme, f"{name} not mentioned in README")
    check(f"{size_mb:.2f} MB" in readme,
          f"README size for {name} should be {size_mb:.2f} MB")

# No stale "no fonts bundled" claims anywhere in README.
for phrase in ("ships no font", "not included", "none bundled",
               "不打包任何字体", "不包含字体"):
    check(phrase not in readme, f"README still contains stale claim: {phrase!r}")

# License split is stated in both README and LICENSE.
check("OFL" in readme and "MIT" in readme, "README must state MIT + OFL split")
check("NOT covered by the MIT" in license_text,
      "LICENSE must carve the bundled fonts out of the MIT grant")

if errors:
    print("FAIL:")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print(f"OK: {len(fonts)} bundled fonts, {len(licenses)} OFL license texts, "
      "README/LICENSE/index.html consistent")
