"""Pure advisory capability selection; no subprocess, network, or install."""
import argparse
import json
from pathlib import Path

REF = Path(__file__).resolve().parents[1] / "references"

def route(request, catalog, workflows, preferences=None):
    if not isinstance(request, dict):
        raise ValueError("request must be object")
    size = request.get("size")
    if size not in ("trivial", "normal", "large"):
        raise ValueError("invalid size")
    if size == "trivial":
        return []
    intents, stack, observed = (request.get("intents", []), request.get("stack", []),
                                 request.get("observed", {}))
    if (not isinstance(intents, list) or not all(isinstance(x, str) for x in intents)
        or not isinstance(stack, list) or not all(isinstance(x, str) for x in stack)
        or not isinstance(observed, dict)):
        raise ValueError("invalid intents, stack or observed")
    unknown = set(intents) - workflows.keys()
    if unknown:
        raise ValueError("unknown intents: " + ", ".join(sorted(unknown)))
    needs = list(dict.fromkeys(cap for intent in intents for cap in workflows[intent]))
    result = []
    preferences = preferences or {}
    for cap in needs:
        # Most specific intent last; preference order is explicit, not catalog order.
        order = []
        for intent in reversed(intents):
            order.extend(preferences.get(intent, {}).get(cap, []))
        order = list(dict.fromkeys(order))
        def preference(e):
            return order.index(e['id']) if e['id'] in order else len(order)
        candidates = [e for e in catalog if e["capability"] == cap and set(e["requires"]) <= set(stack)]
        def ready(e):
            v = observed.get(e["id"], {})
            return (e["kind"] != "reference" and isinstance(v, dict)
                    and v.get("operational") is True and v.get("approved") is True
                    and isinstance(v.get("version"), str) and bool(v["version"].strip()))
        existing = [e for e in candidates if ready(e)]
        if existing:
            chosen = sorted(existing, key=lambda e: (observed[e["id"]].get("project") is not True,
                                                       preference(e), e["kind"] != "project", e["id"]))[0]
            status = "use-existing"
        else:
            refs = [e for e in candidates if e["kind"] == "reference"]
            pool = refs or candidates
            chosen = sorted(pool, key=preference)[0] if pool else None
            status = "reference" if refs else "candidate" if chosen else "native-fallback"
        result.append({"capability": cap, "status": status,
                       "id": chosen["id"] if chosen else None,
                       "reason": chosen["notes"] if chosen else "Use verified native/project method or report gap.",
                       "alternatives": [e["id"] for e in candidates if e != chosen],
                       "execution_authorized": False})
    return result

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, required=True)
    a = parser.parse_args()
    try:
        request = json.loads(a.input.read_text(encoding="utf-8"))
        catalog = json.loads((REF / "catalog.json").read_text(encoding="utf-8"))["entries"]
        config = json.loads((REF / "workflows.json").read_text(encoding="utf-8"))
        result = route(request, catalog, config["workflows"], config.get("preferences"))
    except (ValueError, OSError, KeyError, TypeError) as exc:
        print(json.dumps({"error": str(exc)}, ensure_ascii=True))
        return 2
    print(json.dumps({"advisory": True, "selections": result}, ensure_ascii=True, indent=2))
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
