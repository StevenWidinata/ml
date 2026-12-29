"""Browser checks for the pages behind the login. Start tests/e2e/server.mjs first."""
import asyncio, json, os, re, sys, traceback
from playwright.async_api import async_playwright, expect

BASE = os.environ.get("BASE", "http://localhost:3210")
OUT = "test-output"
SLUGS = [s for s in re.findall(r'slug: "([^"]+)"', "".join(open(f"content/lessons/{f}.ts", encoding="utf8").read() for f in ("linear", "trees", "unlabelled", "neural", "text", "vision", "sequence")))]
UNTESTED = {"umap", "tabnet", "tabpfn", "autogluon", "roberta", "deberta", "sentence-embeddings", "llm", "swin", "yolo", "whisper", "reinforcement-learning"}  # no recorded experiment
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
            await expect(page.locator("canvas")).to_be_attached(timeout=30_000)  # the first software-drawn WebGL page takes about 8 s to start
            for i in range(6):
                await page.evaluate("i => { const t = document.querySelector('canvas').parentElement.parentElement; scrollTo(0, (t.offsetHeight - innerHeight + 64) * i / 5) }", i)
                await page.wait_for_timeout(1500)
                await page.screenshot(path=f"{OUT}/{name}-{i}.png")
            assert await page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert not page.problems, page.problems

        async def winners():
            page = await tab("/winners")
            await page.screenshot(path=f"{OUT}/winners.png", full_page=True)
            area = page.locator("#explorer")
            await area.get_by_role("button", name="Repeated runs with new seeds").click()
            await expect(area.get_by_text("13 winners")).to_be_visible()
            await area.get_by_label("Type of data").select_option("text")
            await expect(area.get_by_role("link", name=re.compile("Math Misunderstandings"))).to_be_visible()
            await area.get_by_label("Search winners").fill("zzzz")
            await area.get_by_role("button", name="Clear filters").click()
            await area.get_by_role("button", name="Show more").click()
            assert await area.locator("ol > li").count() == 24
            assert not page.problems, page.problems
            for lang, width in (("en", 390), ("id", 360)):
                phone = await tab("/winners", viewport={"width": width, "height": 844})
                if lang == "id":
                    await phone.context.add_cookies([{"name": "lang", "value": "id", "url": BASE}])
                    await phone.reload(wait_until="networkidle")
                    await expect(phone.get_by_role("heading", level=1)).to_contain_text("Juara")
                await phone.screenshot(path=f"{OUT}/winners-{lang}.png", full_page=True)
                assert await phone.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"{lang} overflows"
                assert not phone.problems, phone.problems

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

        async def labs():
            page = await tab("/learn/lightgbm")
            await page.screenshot(path=f"{OUT}/lightgbm.png", full_page=True)
            assert not page.problems, page.problems
            for i in range(0, len(SLUGS), 4):
                pages = await asyncio.gather(*(tab(f"/learn/{s}") for s in SLUGS[i:i + 4]))
                for s, page in zip(SLUGS[i:i + 4], pages):
                    await expect(page.locator("#experiments")).to_have_count(0 if s in UNTESTED else 1)
                    assert not page.problems, (s, page.problems)
                    slider = page.locator("main input[type=range]").first
                    if await slider.count():
                        before = await page.locator("main").inner_text()
                        await slider.focus()
                        await slider.press("ArrowRight")
                        await slider.press("ArrowRight")
                        await page.wait_for_timeout(700)
                        assert await page.locator("main").inner_text() != before, f"{s}: the slider changes nothing"
                    await page.screenshot(path=f"{OUT}/lesson-{s}.png", full_page=True)
                    await page.context.close()

        async def practice():
            page = await tab("/practice/churn")
            await page.get_by_role("button", name="days_since_login").click()
            await expect(page.get_by_text("Days since the last login")).to_be_visible()
            upload = page.locator("input[type=file]")
            sample = await page.request.get(BASE + "/api/practice/churn/files/sample_submission.csv")
            good = await sample.text()
            await upload.set_input_files({"name": "bad.csv", "mimeType": "text/csv", "buffer": good[:200].encode()})
            await expect(page.locator("main [role=alert]")).to_contain_text("Wrong number of rows")
            await upload.set_input_files({"name": "constant.csv", "mimeType": "text/csv", "buffer": good.encode()})
            await expect(page.get_by_role("cell", name="0.5000")).to_be_visible()
            for case in ("churn", "prices", "loan", "fraud", "segments", "reviews", "sales", "images", "sounds", "shop", "network"):
                mine = open(f"{OUT}/practice/{case}-solution/submission.csv", encoding="utf8").read()
                r = await (await page.request.post(f"{BASE}/api/practice/{case}/score", data=mine, headers={"Content-Type": "text/csv"})).json()
                want = json.load(open("research/cases/scripts.json"))[case]["solution"]
                assert all(abs(r[k] - want[k]) < 1e-4 for k in want), (case, r, want)
            for path in ("/api/practice/segments/files/train.csv", "/api/practice/churn/files/answers.json", "/api/practice/..%2F..%2Fcontent/files/train.csv", "/api/practice/nope/files/train.csv"):
                assert (await page.request.get(BASE + path)).status == 404, path
            assert (await page.request.post(f"{BASE}/api/practice/churn/score", data="x" * 3_100_000, headers={"Content-Type": "text/csv"})).status == 413
            stranger = await b.new_context()
            assert (await stranger.request.get(BASE + "/api/practice/churn/files/train.csv")).status == 401
            assert (await stranger.request.post(BASE + "/api/practice/churn/score", data=good)).status == 401
            await expect(page.get_by_text("hidden", exact=True)).to_be_visible()
            await page.get_by_role("button", name="End the practice").click()
            await expect(page.get_by_role("cell", name="0.5000")).to_have_count(2)
            await page.get_by_text("Show the worked solution").click()
            await page.screenshot(path=f"{OUT}/practice-churn.png", full_page=True)
            expected = {"Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)"}
            assert not set(page.problems) - expected, page.problems
            for path in ("/practice", "/practice/prices", "/practice/loan", "/practice/fraud", "/practice/segments", "/practice/reviews", "/practice/sales", "/practice/images", "/practice/sounds", "/practice/shop", "/practice/network", "/practice/data/cancer", "/practice/data/wine", "/practice/data/diabetes"):
                page = await tab(path)
                await page.screenshot(path=f"{OUT}/{path[1:].replace('/', '-')}.png", full_page=True)
                assert not page.problems, (path, page.problems)
                await page.context.close()

        async def lab():
            page = await tab("/lab")
            main = page.locator("main")
            await page.get_by_role("button", name="Add to the log").click()
            await page.get_by_label("Leaves per tree").select_option("4")
            await page.get_by_label("Rows and columns per tree").select_option("0.6")
            await page.get_by_role("button", name="Jump to the best local score").click()
            await page.get_by_role("button", name="Add to the log").click()
            await expect(main.get_by_text("wins on 5 of 5 seeds")).to_be_visible()
            await expect(main.get_by_role("cell", name="sealed")).to_have_count(2)
            await page.get_by_role("button", name="Open the 4,000 sealed rows").click()
            await expect(main.get_by_text("the leader was ahead as well")).to_be_visible()
            await page.reload(wait_until="networkidle")
            await expect(main.get_by_text("wins on 5 of 5 seeds")).to_be_visible()
            await page.screenshot(path=f"{OUT}/lab.png", full_page=True)
            await page.get_by_role("button", name="Neural network").click()
            await expect(page.get_by_label("Batch size")).to_be_visible()
            await page.screenshot(path=f"{OUT}/lab-network.png")
            await page.get_by_role("button", name="Transformer").click()
            await expect(page.get_by_label("Read other text first")).to_be_visible()
            await expect(main.get_by_text("wins on")).to_have_count(0)  # loan runs are never compared with review runs
            await page.get_by_role("button", name="Add to the log").click()
            await page.get_by_label("Read other text first").select_option("0")
            await page.get_by_role("button", name="Add to the log").click()
            await expect(main.get_by_role("cell", name="sealed")).to_have_count(2)
            await page.screenshot(path=f"{OUT}/lab-transformer.png", full_page=True)
            assert not page.problems, page.problems

        async def menu():
            page = await tab("/learn", viewport={"width": 360, "height": 740}, has_touch=True, is_mobile=True)
            await page.get_by_role("button", name="Menu").click()
            await page.screenshot(path=f"{OUT}/menu.png")
            await page.get_by_role("link", name="Practice").click()
            await page.wait_for_url("**/practice")
            await expect(page.locator("#menu")).to_be_hidden()
            assert not page.problems, page.problems

        async def phone():
            for path in ("/roadmap", "/learn", "/learn/knn", "/learn/random-forest", "/learn/linear-regression", "/learn/k-means", "/learn/pca", "/learn/tfidf", "/learn/cnn", "/learn/lag-features", "/learn/graph-networks", "/lab", "/practice", "/practice/loan", "/practice/segments", "/practice/reviews", "/practice/images", "/practice/network", "/practice/data/cancer"):
                page = await tab(path, viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
                wide = await page.evaluate("[...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('pre, .overflow-x-auto, .sr-only, [class*=sr-only]')).slice(0,3).map(e => e.outerHTML.slice(0,120))")
                assert not wide, (path, wide)
                assert await page.evaluate("document.documentElement.scrollWidth <= innerWidth && innerWidth === 390"), f"{path} scrolls sideways"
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
            "winners": winners(),
            "lesson": lesson(),
            "every lesson": labs(),
            "practice": practice(),
            "experiment lab": lab(),
            "menu": menu(),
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
