#!/usr/bin/env python3
"""Replace the visible "VS Code" name on the Welcome page. Usage: rebrand_text.py <vscode dir>"""
import sys
from pathlib import Path

BASE = "src/vs/workbench/contrib/welcomeGettingStarted"
FILES = (
    f"{BASE}/common/gettingStartedContent.ts",
    f"{BASE}/browser/gettingStarted.contribution.ts",
)

for rel in FILES:
    path = Path(sys.argv[1]) / rel
    text = path.read_text(encoding="utf-8")
    count = text.count("VS Code")
    if not count:
        sys.exit(f"'VS Code' not found in {rel}, upstream changed")
    path.write_bytes(text.replace("VS Code", "VSNexCode").encode("utf-8"))
    print(f"   {rel}: {count} replaced")
