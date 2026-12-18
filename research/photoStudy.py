"""Assemble a local photo study with embedded photographs, markers and bilingual readings."""
import json
from pathlib import Path
from html import escape

ROOT = Path(__file__).resolve().parent


def write(output, study, room, title, subtitle, evidence, labels):
    template = (ROOT / "photoStudy.html.in").read_text(encoding="utf-8")
    for item, label in zip(study["views"], labels, strict=True):
        item["标签"] = label
    for key, text in {
        "room": room, "title": title, "subtitle": subtitle, "count": len(study["records"]),
        "photos": len(study["views"]), "pins": len(study["points"]),
    }.items():
        template = template.replace("{{" + key + "}}", escape(str(text)))
    assert "{{" not in template
    assert template.count("<!--evidence-->") == template.count("/*DATA*/") == 1
    template = template.replace("<!--evidence-->", (ROOT / evidence).read_text(encoding="utf-8"))
    data = json.dumps(study, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    with output.open("x", encoding="utf-8") as out:
        out.write(template.replace("/*DATA*/", data))

