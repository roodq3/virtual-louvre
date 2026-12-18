"""Rebuild the maintenance-only room comparison from Louvre ARK JSON files.

Usage: python scripts/check_cases.py /path/to/ark-json
Input files: cl#########.json from https://collections.louvre.fr/en/ark:/53355/<ark>.json
No missing records or changed ARKs may replace the existing comparison.
"""
from pathlib import Path
import json
import sys


def collect(directory):
    keys = json.loads(Path("src/catalog/caseImages.json").read_text(encoding="utf-8"))
    result = {}
    for key in sorted(keys):
        record = json.loads((directory / (key + ".json")).read_text(encoding="utf-8"))
        if record["arkId"] != key:
            raise ValueError("Unexpected ARK at " + key)
        result[key] = dict(date=record["modified "], room=record["room"], location=record["currentLocation"])
    return result


if __name__ == "__main__":
    comparison = collect(Path(sys.argv[1]))
    Path("scripts/caseLocations.json").write_text(
        json.dumps(comparison, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
