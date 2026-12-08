#!/usr/bin/env python3
"""Screenshot every step of every lesson and report console errors.

Usage: python3 scripts/check.py http://localhost:4173 [out_dir] [--steps all|first-last]
  For the single-file build: (cd dist-html && python3 -m http.server 4175 &) then check http://localhost:4175
Needs: pip install playwright && playwright install chromium (already present in Claude's sandbox).
"""
import asyncio, json, pathlib, sys
from playwright.async_api import async_playwright

base = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://localhost:4173"
out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith("--") else "check-shots")
mode = "all" if "--steps" not in sys.argv else sys.argv[sys.argv.index("--steps") + 1]
root = pathlib.Path(__file__).resolve().parent.parent / "src/content"
course = json.loads((root / "course.json").read_text())

async def main():
    out.mkdir(parents=True, exist_ok=True)
    problems = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width": 1440, "height": 900})
        pg.on("console", lambda m: problems.append(f"console {m.type}: {m.text}") if m.type == "error" else None)
        pg.on("pageerror", lambda e: problems.append(f"page error: {e}"))
        await pg.goto(f"{base}/#home")
        await pg.wait_for_timeout(800)
        await pg.screenshot(path=str(out / "00-home.png"))
        for m in course["modules"]:
            for lid in m["lessons"]:
                lesson = json.loads((root / "lessons" / f"{lid}.json").read_text())
                n = len(lesson["steps"])
                steps = range(1, n + 1) if mode == "all" else sorted({1, n})
                for s in steps:
                    await pg.goto(f"{base}/#{lid}--{s}")
                    await pg.wait_for_timeout(1400)
                    # flag text that overflows its node card
                    over = await pg.evaluate("""() => [...document.querySelectorAll('.node.is-shown .node-label')]
                        .filter(t => t.getBBox().width > 140).map(t => t.textContent)""")
                    for t in over:
                        problems.append(f"{lid}/{s}: node label too wide: {t}")
                    # flag pills (badges, flow/edge labels) that overlap each other or a visible node card
                    clashes = await pg.evaluate("""() => {
                        const box = el => el.getBoundingClientRect();
                        const hit = (a, b) => a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2;
                        const pills = [...document.querySelectorAll('.diagram .pill')].map(p => ({ t: p.textContent, r: box(p.querySelector('rect')) }));
                        const cards = [...document.querySelectorAll('.diagram .node.is-shown')].map(n => ({ t: n.querySelector('.node-label').textContent, r: box(n.querySelector('.node-card')) }));
                        const out = [];
                        pills.forEach((a, i) => pills.slice(i + 1).forEach(b => { if (hit(a.r, b.r)) out.push(`labels overlap: "${a.t}" and "${b.t}"`); }));
                        pills.forEach(a => cards.forEach(c => { if (hit(a.r, c.r)) out.push(`label "${a.t}" covers node "${c.t}"`); }));
                        return out;
                    }""")
                    for c in clashes:
                        problems.append(f"{lid}/{s}: {c}")
                    await pg.screenshot(path=str(out / f"{lid}-{s:02d}.png"))
        await b.close()
    print(f"Screenshots in {out}/")
    print("\n".join(problems) if problems else "No console errors, overflowing labels or overlapping labels.")
    sys.exit(1 if problems else 0)

asyncio.run(main())
