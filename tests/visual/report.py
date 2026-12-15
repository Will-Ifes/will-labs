from html import escape
from pathlib import Path
from sys import argv
from PIL import Image, ImageChops

root = Path(argv[1])
base, current, diff = (root / name for name in ('base', 'current', 'diff'))
diff.mkdir(parents=True, exist_ok=True)
before = {p.name for p in base.glob('*.png')}
after = {p.name for p in current.glob('*.png')}
if not before or not after:
    raise SystemExit("Faltam capturas para comparar")
rows = []
for name in sorted(before | after):
    safe = escape(name)
    if name not in before or name not in after:
        state = "Nova" if name in after else "Ausente"
        folder = "current" if name in after else "base"
        rows.append(f'<details><summary>{state} · {safe}</summary><img loading="lazy" src="{folder}/{safe}"></details>')
        continue
    with Image.open(base / name) as left, Image.open(current / name) as right:
        size = tuple(map(max, left.size, right.size))
        def canvas(image):
            result = Image.new('RGB', size, 'white')
            result.paste(image.convert('RGB'))
            return result
        delta = ImageChops.difference(canvas(left), canvas(right))
        if not delta.getbbox() and left.size == right.size:
            continue
        delta.save(diff / name)
        rows.append(f'<details><summary>{safe} · {left.size} → {right.size}</summary><input type="range" aria-label="Comparar versões" oninput="this.nextElementSibling.style.setProperty(\'--x\',this.value+\'%\')"><div><img loading="lazy" alt="Antes" src="base/{safe}"><img loading="lazy" alt="Depois" src="current/{safe}"></div><img loading="lazy" alt="Diferença" src="diff/{safe}"></details>')
(root/'index.html').write_text(f"""<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Revisão visual</title>
<style>body{{font:16px system-ui;max-width:1000px;margin:auto}}div{{display:grid}}img{{width:100%;grid-area:1/1}}img+img{{clip-path:inset(0 0 0 var(--x,50%))}}input{{width:100%}}summary{{padding:12px;cursor:pointer}}</style>
<h1>{len(rows)} mudanças em {len(before|after)} cenários</h1>"""+''.join(rows),encoding='utf8')
print(len(rows), 'mudanças em', len(before|after), 'cenários')
if before - after:
    raise SystemExit("Capturas ausentes na versão atual")
