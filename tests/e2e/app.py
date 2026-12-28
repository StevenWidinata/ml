"""Browser checks for the pages behind the login. Start tests/e2e/server.mjs first."""
import asyncio, os, re, sys, traceback
from playwright.async_api import async_playwright, expect

BASE = os.environ.get("BASE", "http://localhost:3210")
OUT = "test-output"
os.makedirs(OUT, exist_ok=True)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        first = await b.new_context()
        page = await first.new_page()
        await page.goto(BASE + "/login", wait_until="networkidle")
        await page.get_by_role("button", name="Turn on the lamp").click()
        await page.get_by_label("Username").fill("tester")
        await page.get_by_label("Password", exact=True).fill("throwaway-pass")
        await page.get_by_label("Password", exact=True).press("Enter")
        await page.wait_for_url(BASE + "/")
        cookies = await first.cookies()
        await first.close()

        async def tab(path, **options):
            options.setdefault("viewport", {"width": 1440, "height": 860})
            context = await b.new_context(**options)
            await context.add_cookies(cookies)
            page = await context.new_page()
            page.problems = []
            page.on("console", lambda m: page.problems.append(m.text) if m.type in ("error", "warning") and "GPU stall" not in m.text and "GL Driver" not in m.text else None)
            page.on("pageerror", lambda e: page.problems.append(str(e)))
            await page.goto(BASE + path, wait_until="networkidle")
            return page

        async def story(name, **options):
            page = await tab("/", **options)
            await expect(page.locator("canvas")).to_be_attached()
            for i in range(6):
                await page.evaluate("i => { const t = document.querySelector('canvas').parentElement.parentElement; scrollTo(0, (t.offsetHeight - innerHeight + 64) * i / 5) }", i)
                await page.wait_for_timeout(1500)
                await page.screenshot(path=f"{OUT}/{name}-{i}.png")
            assert await page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert not page.problems, page.problems

        async def roadmap():
            page = await tab("/roadmap")
            boxes = page.locator("#foundations input[type=checkbox]")
            for i in range(3):
                await boxes.nth(i).check()
            await expect(page.get_by_text("1 of 10 steps done")).to_be_visible()
            await page.reload(wait_until="networkidle")
            await expect(boxes.nth(2)).to_be_checked()
            await expect(page.get_by_text("1 of 10 steps done")).to_be_visible()
            await page.screenshot(path=f"{OUT}/roadmap.png")
            await page.keyboard.press("Control+k")
            await page.keyboard.type("neighb")
            await page.keyboard.press("Enter")
            await page.wait_for_url("**/learn/knn")
            assert not page.problems, page.problems

        async def lesson():
            page = await tab("/learn/knn")
            k = page.get_by_label("Neighbours (k)")
            train = page.locator("figcaption").first
            await k.focus()
            for _ in range(8):
                await k.press("ArrowLeft")
            await expect(train).to_contain_text("On its own training rows100.0%")
            await page.screenshot(path=f"{OUT}/lab-k1.png")
            box = await page.locator("canvas").bounding_box()
            await page.mouse.move(box["x"] + 60, box["y"] + 60)
            await page.get_by_label("Put both columns on one scale").uncheck()
            await k.fill("9")
            await page.wait_for_timeout(200)
            await page.screenshot(path=f"{OUT}/lab-unscaled.png")
            await page.get_by_label("Income decides almost every neighbour").check()
            await expect(page.get_by_text("Right.")).to_be_visible()
            await page.get_by_role("button", name="Mark lesson as done").click()
            await expect(page.get_by_role("button", name="Lesson done")).to_be_visible()
            await page.evaluate("scrollTo(0,0)")
            await page.screenshot(path=f"{OUT}/lesson.png", full_page=True)
            assert not page.problems, page.problems

        async def phone():
            for path in ("/roadmap", "/learn", "/learn/knn"):
                page = await tab(path, viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
                wide = await page.evaluate("[...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('pre, .overflow-x-auto, .sr-only, [class*=sr-only]')).slice(0,3).map(e => e.outerHTML.slice(0,120))")
                assert not wide, (path, wide)
                await page.screenshot(path=f"{OUT}/phone{path.replace('/', '-')}.png", full_page=True)
                assert not page.problems, page.problems

        async def indonesian():
            page = await tab("/learn/knn")
            await page.get_by_role("button", name="Indonesia").click()
            await expect(page.get_by_role("heading", name="Tiga eksperimen")).to_be_visible()
            left = await page.evaluate("(() => { const m = document.querySelector('main').cloneNode(true); m.querySelectorAll('a, pre, code').forEach(e => e.remove()); return m.textContent })()")
            assert not re.search(r"\b(the|which|your|with)\b", left, re.I), "English left on the Indonesian page"
            await expect(page.locator("html")).to_have_attribute("lang", "id")

        cases = {
            "3d story": story("story"),
            "3d story, phone, reduced motion": story("pstory", viewport={"width": 390, "height": 844}, reduced_motion="reduce"),
            "roadmap, saved progress, search": roadmap(),
            "lesson": lesson(),
            "phone width": phone(),
            "indonesian": indonesian(),
        }
        results = await asyncio.gather(*cases.values(), return_exceptions=True)
        await b.close()
    for name, r in zip(cases, results):
        print("PASS" if r is None else "FAIL", name)
        if r is not None:
            traceback.print_exception(r, limit=-1)
    sys.exit(any(r is not None for r in results))

asyncio.run(main())
