#!/usr/bin/env python3
"""Merge NexCode overrides into upstream product.json.

Usage: python3 -I merge_product.py <upstream product.json> <overrides.json>
Rewrites the first file in place. Keys listed in overrides["__remove__"] are
deleted; every other override key replaces the upstream value.
"""
import json
import sys

if len(sys.argv) != 3:
    sys.exit(__doc__)
target, overrides_path = sys.argv[1:]
with open(target, encoding="utf-8") as f:
    product = json.load(f)
with open(overrides_path, encoding="utf-8") as f:
    overrides = json.load(f)

removed = overrides.pop("__remove__", [])
unknown = [k for k in overrides if k not in product]
for key, value in overrides.items():
    product[key] = value
missing = []
for key in removed:
    if key in product:
        del product[key]
    else:
        missing.append(key)

with open(target, "w", encoding="utf-8") as f:
    json.dump(product, f, indent="\t", ensure_ascii=False)
    f.write("\n")

print(f"product.json: {len(overrides)} overridden, {len(removed) - len(missing)} removed")
if unknown:
    print("note: keys added (not in upstream):", ", ".join(unknown))
if missing:
    print("note: keys to remove not found upstream:", ", ".join(missing))
