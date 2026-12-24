"""Read-only metadata gate; not legal certification. Python 3.9+, stdlib."""
import argparse
import json
from pathlib import Path

REQUIRED = {"C%02d" % n for n in range(1, 18)}
STATUSES = {"pass", "fail", "pending", "not_applicable"}

def nonempty(value):
    return isinstance(value, str) and bool(value.strip())

def validate(review):
    if not isinstance(review, dict):
        return ["review must be an object"]
    errors = []
    for field in ("jurisdiction", "scope"):
        if not nonempty(review.get(field)):
            errors.append("missing " + field)
    rows = review.get("controls")
    if not isinstance(rows, list):
        return errors + ["controls must be a list"]
    seen = set()
    for index, row in enumerate(rows):
        if not isinstance(row, dict):
            errors.append("invalid row %d" % index)
            continue
        code = row.get("id")
        if not isinstance(code, str) or code not in REQUIRED:
            errors.append("unknown control at row %d" % index)
            continue
        if code in seen:
            errors.append(code + ": duplicate")
        seen.add(code)
        status = row.get("status")
        if not isinstance(status, str) or status not in STATUSES:
            errors.append(code + ": invalid status")
        elif status in ("fail", "pending"):
            errors.append(code + ": " + status)
        elif status in ("pass", "not_applicable"):
            ev = row.get("evidence")
            if not isinstance(ev, list) or not ev or not all(nonempty(x) for x in ev):
                errors.append(code + ": missing evidence")
        for key in ("owner", "reason"):
            if not nonempty(row.get(key)):
                errors.append(code + ": missing " + key)
    errors.extend(code + ": missing" for code in sorted(REQUIRED - seen))
    return errors

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("review", type=Path)
    args = p.parse_args()
    try:
        errors = validate(json.loads(args.review.read_text(encoding="utf-8")))
    except (OSError, ValueError) as exc:
        errors = ["invalid review: " + type(exc).__name__]
    print(json.dumps({"metadata_gate": "blocked" if errors else "complete",
                      "errors": errors, "legal_certification": False}, ensure_ascii=True))
    return int(bool(errors))

if __name__ == "__main__":
    raise SystemExit(main())
