"""Browser checks for the pages behind the login. Start tests/e2e/server.mjs first. Name cases to run only those: python tests/e2e/app.py "winners" "lesson"."""
import datetime
import asyncio, json, os, re, sys, traceback
from playwright.async_api import async_playwright, expect

BASE = os.environ.get("BASE", "http://localhost:3210")
OUT = "test-output"
SLUGS = [s for s in re.findall(r'slug: "([^"]+)"', "".join(open(f"content/lessons/{f}.ts", encoding="utf8").read() for f in ("linear", "trees", "unlabelled", "neural", "text", "vision", "sequence", "preprocessing", "validation")))]
# How to solve the mission of each easy lesson: slider steps, menus, checkboxes and buttons.
MISSIONS = {
    "linear-regression": [("slide", "Highest power of x", 4)],
    "logistic-regression": [("pick", "Pattern", "Rings"), ("pick", "Columns given to it", "Plus squares")],
    "ridge": [("slide", "Penalty (alpha)", 3)],
    "knn": [("slide", "Neighbours (k)", -8)],
    "naive-bayes": [("pick", "Pattern", "Two groups"), ("slide", "Noise", -9)],
    "k-fold": [("slide", "Training rows", 4)],
    "group-folds": [("slide", "How recognisable a patient is", 1), ("pick", "Show the folds", "Whole patients")],
    "time-splits": [("slide", "How fast the level wanders", 2), ("pick", "Your test", "The last 28 known days")],
    "leakage": [("tick", "Half the rows were pasted twice", False), ("tick", "Keep a column that is filled in afterwards")],
    "leaderboard": [("slide", "Rows behind the public score", 3)],
    "adversarial-validation": [("slide", "How far the test file moved", 5), ("tick", "Count test-like training rows more")],
    "nested-validation": [("slide", "Settings tried", 3)],
    "decision-tree": [("slide", "Depth", 4)],
    "random-forest": [("slide", "Smallest leaf", 6)],
    "gradient-boosting": [("pick", "Learning rate", "1"), ("slide", "Trees", 5)],
    "lightgbm": [("slide", "num_leaves", -2)],
    "xgboost": [("slide", "max_depth", 4), ("pick", "Smallest leaf", "10")],
    "catboost": [("pick", "Whose answers count", "Only the rows before you")],
    "extra-trees": [("pick", "Pattern", "Rings"), ("slide", "Trees", 3)],
    "adaboost": [("slide", "Rounds", 5)],
    "missing-values": [("pick", "What you do", "Median, and mark the gap")],
    "outliers": [("pick", "What you do with flagged values", "Divide by ten")],
    "duplicates": [("slide", "Copies per 100 rows", 2)],
    "scaling": [("tick", "Add one customer who earns 400,000"), ("pick", "Ruler", "Lowest to highest: 0 to 1")],
    "encoding": [("pick", "Encoding", "One-hot")],
    "target-encoding": [("tick", "Compute each row's average from the other folds")],
    "group-statistics": [("slide", "How different the patients are", 6), ("tick", "Subtract each patient's own median")],
    "dates": [("pick", "The hour as", "Three circles: 24, 12 and 8 hours")],
    "feature-selection": [("slide", "Random columns to choose from", 2)],
    "class-imbalance": [("slide", "Alarm from a probability of", -5)],
    "lasso": [("slide", "Penalty (alpha)", -1)],
    "elastic-net": [("slide", "Penalty (alpha)", 1)],
    "svm": [("slide", "gamma (reach of each row)", 4)],
    "lda-qda": [("pick", "Pattern", "Rings"), ("pick", "Model", "QDA, a shape per class")],
    "gam": [("slide", "Smoothness penalty", 2)],
    "pca": [("slide", "Numbers kept per picture", 1)],
    "svd": [("slide", "Numbers kept per picture", -3)],
    "nmf": [("slide", "Numbers kept per picture", 2)],
    "autoencoder": [("slide", "Numbers kept per picture", -2)],
    "k-means": [("press", "Next round")] * 4,
    "hierarchical": [("pick", "Points", "Stretched groups"), ("pick", "How distance between groups is measured", "Nearest pair"), ("slide", "Stop at this many groups", 3)],
    "dbscan": [("slide", "Reach (eps)", 4)],
    "hdbscan": [("slide", "Smallest group", -3)],
    "gmm": [("pick", "Shape of each group", "Only circles")],
    "tsne": [("slide", "perplexity", -3)],
    "umap": [("slide", "Strings for each row (n_neighbors)", -3)],
    "isolation-forest": [("slide", "Trees", 3)],
    "lof": [("slide", "Neighbours", -1)],
    "voting": [("slide", "0 counts votes, 1 averages probabilities", 1)],
    "bagging": [("slide", "Trees", 4)],
    "blending": [("slide", "Weight of the logistic model", 7)],
    "hill-climbing": [("slide", "Models added so far", 1)],
    "stacking": [("slide", "C of the model on top", -2)],
    "autogluon": [("tick", "Leave the leaky column in")],
    "gaussian-process": [("slide", "Length scale", 1)],
    "lag-features": [("slide", "Shortest lag, in days", 6)],
    "exponential-smoothing": [("pick", "Trend", "Turns before the forecast"), ("slide", "alpha", 2)],
    "arima": [("slide", "Past days it uses", 4)],
    "prophet": [("pick", "Trend", "Turns before the forecast"), ("slide", "Places where the trend may bend", 2)],
    "ranking": [("press", "Move up Item C"), ("press", "Move up Item C")],
    "matrix-factorisation": [("slide", "Numbers per person and film", 1)],
    "graph-networks": [("slide", "Rounds", 3)],
    "reinforcement-learning": [("slide", "Games played", 2)],
    "text-cleanup": [("tick", "Remove stop words")],
    "tfidf": [("pick", "Cut the text into", "Three-letter pieces")],
    "typos-and-slang": [("tick", "Repair typing mistakes", False)],
    "truncation": [("pick", "Keep", "Start and end")],
    "word-vectors": [("slide", "Sentences it has read", 3)],
    "cnn": [("pick", "Filter", "Level edges")],
    "augmentation": [("pick", "Digit", "6"), ("tick", "Turn upside down")],
    "spectrograms": [("slide", "Window", 1)],
    "mlp": [("slide", "Epochs", 4)],
    "embeddings": [("slide", "Rounds of learning", 4)],
    "tabm": [("slide", "Members", 4)],
    "ft-transformer": [("tick", "Let the columns talk in pairs")],
    "tabpfn": [("slide", "Made-up tables it has seen", 5)],
    "tabnet": [("slide", "Looks", 2)],
    "rnn": [("tick", "Give the memory a gate")],
    "bert": [("press", "strap")],
    "roberta": [("tick", "New gaps at every pass")],
    "deberta": [("tick", "Tell it where each word stands")],
    "modernbert": [("pick", "Room in the network", "8,192 pieces"), ("tick", "Look mostly nearby")],
    "sentence-embeddings": [("tick", "Search by meaning")],
    "llm": [("slide", "Strips (rank)", 2)],
    "resnet": [("tick", "Short cuts around the layers")],
    "efficientnet": [("tick", "Split the work"), ("slide", "Channels", 1), ("slide", "Layers", 2)],
    "vit": [("slide", "Pictures it has seen", 2)],
    "swin": [("tick", "Shift the windows every second layer"), ("slide", "Layers", 2)],
    "yolo": [("slide", "Smallest confidence that counts", 5), ("slide", "Overlap that makes two boxes the same", -9)],
    "unet": [("tick", "Bridges for the fine picture")],
    "whisper": [("tick", "Let it use what it knows about language")],
}
UNTESTED = {"umap", "tabnet", "tabpfn", "autogluon", "roberta", "deberta", "sentence-embeddings", "llm", "swin", "yolo", "whisper", "reinforcement-learning"}  # no recorded experiment
os.makedirs(OUT, exist_ok=True)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        # Sign in with reduced motion: starting the 3D home in software can freeze the next page for several seconds.
        first = await b.new_context(reduced_motion="reduce")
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
                await page.evaluate("i => { const t = document.querySelector('canvas').parentElement.parentElement; scrollTo(0, (t.offsetHeight - document.querySelector('canvas').parentElement.clientHeight) * i / 5) }", i)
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
            await expect(page.get_by_role("heading", level=2, name="Foundation meadow")).to_be_visible()
            await page.get_by_role("button", name="Checkpoint: Foundations").click()
            card = page.get_by_role("dialog")
            for i in range(3):
                await card.get_by_role("checkbox").nth(i).check()
            await expect(card.get_by_text("Done", exact=True)).to_be_visible()
            await card.get_by_role("button", name=re.compile("Next: Linear regression")).click()  # the stop after the one finished last
            await expect(card.get_by_role("link", name="Start")).to_have_attribute("href", "/learn/linear-regression")
            await page.keyboard.press("Escape")
            await expect(card).to_have_count(0)
            await page.get_by_role("button", name="Go to my next stop").click()
            await expect(page).to_have_url(BASE + "/roadmap?area=first-submission")
            await expect(page.locator("#my-spot")).to_be_in_viewport()
            await expect(page.get_by_role("button", name="Go to my next stop")).to_have_count(0)
            await page.screenshot(path=f"{OUT}/roadmap.png")
            await page.reload(wait_until="networkidle")
            await expect(page.locator("#my-spot")).to_contain_text("Linear regression")
            await page.go_back()
            await expect(page.get_by_text("1 of 5 stops done")).to_be_visible()
            # The server already knows the next stop, before any script runs.
            html = await (await page.request.get(BASE + "/")).text()
            assert re.search(r"<h1[^>]*>Linear regression</h1>", html), "home does not start with the next stop"
            await page.goto(BASE + "/roadmap?area=track", wait_until="networkidle")
            await page.get_by_role("button", name="Text", exact=True).click()
            await expect(page.get_by_role("button", name="TF-IDF")).to_be_visible()
            await page.get_by_role("button", name="List", exact=True).click()
            await page.locator("summary", has_text="Tree forest").click()
            await expect(page.get_by_role("button", name="AdaBoost")).to_be_visible()
            await page.keyboard.press("Control+k")
            await page.keyboard.type("neighb")
            await page.keyboard.press("Enter")
            await page.wait_for_url("**/learn/knn")
            assert not page.problems, page.problems

        async def answer_all(box, count):
            """Tap the first open option until each question is solved, as somebody who only guesses."""
            for i in range(count):
                await expect(box.get_by_text(f"Question {i + 1} of {count}")).to_be_visible()
                onward = box.get_by_role("button", name=re.compile("^(Next question|Finish)$"))
                for _ in range(20):
                    if await onward.count():
                        break
                    await box.locator("[role=group] button[aria-disabled=false]").first.click()
                await onward.click()
            await expect(box.get_by_text("right on the first try")).to_be_visible()

        async def quiz():
            page = await tab("/quiz/ensembling")
            box = page.locator("[data-player]")
            await answer_all(box, 10)
            await expect(box.get_by_text("This stop is now done on your map.")).to_be_visible()
            saved = "JSON.parse(localStorage.getItem('ml:quiz'))"
            first = await page.evaluate(saved)
            missed = [k for k, a in first.items() if a["step"]]
            assert len(first) == 10 and missed, first
            await expect(box.get_by_text(re.compile("comes? back tomorrow"))).to_be_visible()
            await box.get_by_role("button", name="Draw other questions").click()
            await expect(box.get_by_text("Question 1 of 10")).to_be_visible()
            await box.get_by_role("link", name="Back to the map").click() if await box.get_by_role("link", name="Back to the map").count() else await page.goto(BASE + "/roadmap", wait_until="networkidle")
            await expect(page.locator("#my-spot")).to_contain_text("Checkpoint")
            await expect(page.get_by_role("button", name=re.compile("^Review:"))).to_have_count(0)
            await page.goto(BASE + "/review", wait_until="networkidle")
            await expect(page.get_by_role("heading", name="Nothing to review today")).to_be_visible()
            await expect(page.get_by_text(re.compile("The next questions come back on"))).to_be_visible()
            # Two days later the missed ones are back, on the map and on their page.
            await page.clock.set_fixed_time(datetime.datetime.now() + datetime.timedelta(days=2))
            await page.goto(BASE + "/roadmap", wait_until="networkidle")
            await page.get_by_role("button", name=re.compile(f"^Review: {len(missed)} question")).click()
            await page.screenshot(path=f"{OUT}/review-stop.png")
            await page.get_by_role("dialog").get_by_role("link", name="Start").click()
            await page.wait_for_url("**/review")
            await page.get_by_role("button", name="Start", exact=True).click()
            asked = {q["question"]: q for q in await (await page.request.get(f"{BASE}/api/questions?ids={','.join(missed)}")).json()}
            for i in range(len(missed)):  # this time everything is known
                await expect(box.get_by_text(f"Question {i + 1} of {len(missed)}")).to_be_visible()
                shown = await box.locator("h3").inner_text()
                q = next(q for text, q in asked.items() if shown.startswith(text))
                turns = q.get("turns")
                for k in [turns.index(n) for n in range(len(turns))] if turns else [q["answer"]]:
                    await box.locator("[role=group] button").nth(k).click()
                await box.get_by_role("button", name=re.compile("^(Next question|Finish)$")).click()
            await expect(box.get_by_text(f"{len(missed)} of {len(missed)} right on the first try")).to_be_visible()
            later = await page.evaluate(saved)
            assert all(later[k]["step"] == 2 and later[k]["ok"] for k in missed), later
            await expect(page.get_by_text("10 of 10 right").first).to_be_visible()
            await page.reload(wait_until="networkidle")
            await expect(page.get_by_role("heading", name="Nothing to review today")).to_be_visible()
            # The server knows about waiting questions before any script runs.
            await page.context.add_cookies([{"name": "review", "value": "1700000000-3", "url": BASE}])
            assert "Review: 3 questions" in await (await page.request.get(BASE + "/")).text()
            await page.goto(BASE + "/quiz/ensembling?level=expert", wait_until="networkidle")
            await answer_all(box, 10)
            assert not page.problems, page.problems

        async def secrets():
            """Every clue leads to its stop, and every game can be finished."""
            src = open("content/secrets.ts", encoding="utf8").read()
            areas = re.findall(r'^  "?([a-z-]+)"?: \{\n    title: l\("([^"]+)"', src, re.M)
            assert len(areas) == 10, areas
            async def play(page, area):
                box = page.locator("main")
                async def tap(name):
                    await box.get_by_role("button", name=re.compile(name)).first.click()
                async def slide(name, value):
                    await box.get_by_label(name, exact=True).fill(str(value))
                if area == "foundations":
                    for name in ("^Tulip", "^Poppy", "^Lily"):
                        await tap("^Buttercup|^Tulip Tuesday")
                        await expect(box.get_by_text("Not this one.")).to_be_visible()
                        await tap(name)
                        if name != "^Lily":
                            await tap("Next round")
                elif area == "validation":
                    for i, name in enumerate(("Medicine", "Reason for leaving", "Shots in the match")):
                        await tap(name)
                        if i < 2:
                            await tap("Next round")
                elif area == "first-submission":
                    await slide("Your one number", 3)
                    await expect(box.get_by_text("This is the lowest total.")).to_be_visible()
                    await tap("times itself")
                    await slide("Your one number", 5)
                elif area == "trees-and-boosting":
                    for name in ("a cat", "sea", "eggs", "heavier", "trunk", "feathers"):
                        if await box.get_by_text("You needed").count():
                            break
                        await tap(name)
                    await expect(box.get_by_text(re.compile("You needed [456] questions"))).to_be_visible()
                    await tap("Start again")
                    for name in ("sea", "eggs", "heavier"):
                        await tap(name)
                elif area == "neural-networks":
                    for i, limit in enumerate((1, 2)):
                        await slide("It lights from this total on", limit)
                        await tap("Next round")
                    await tap("It cannot be done")
                elif area == "tuning":
                    for _ in range(3):
                        await tap("^Flip ten|^Play again")
                        await tap("^Everybody flips")
                elif area == "ensembling":
                    for name in "ABC":
                        await tap(f"^Model {name}")
                    await expect(box.get_by_text(re.compile("[4-7] of 8 right"))).to_be_visible()
                    await tap("^Model B")
                    await tap("^Model E")
                else:
                    await box.locator("[role=group] button").last.click()
                    await expect(box.get_by_role("link", name=re.compile(", 20"))).to_have_attribute("href", re.compile("^https://www.kaggle.com/"))
                await expect(box.get_by_role("heading", name="What this shows")).to_be_visible()
            page = await tab("/roadmap?area=foundations")
            for i, (area, title) in enumerate(areas):
                await page.goto(f"{BASE}/roadmap?area={area}", wait_until="networkidle")
                await page.get_by_role("button", name="Look closer").click()
                look = page.get_by_role("dialog")
                places = look.get_by_role("group").get_by_role("button")
                await places.nth(1).click()
                await expect(look.get_by_text("Not here.")).to_be_visible()
                await places.nth(0).click()
                await expect(look.get_by_text("You found it.")).to_be_visible()
                await look.get_by_role("link", name="Open the hidden stop").click()
                await page.wait_for_url(f"**/secret/{area}")
                await expect(page.get_by_role("heading", level=1, name=title)).to_be_visible()
                await play(page, area)
            await page.goto(BASE + "/roadmap?area=foundations", wait_until="networkidle")
            await expect(page.get_by_text("10 of 10 hidden stops found")).to_be_visible()
            await expect(page.get_by_text("0 of 5 stops done")).to_be_visible()  # a hidden stop never counts for the path
            assert (await page.request.get(BASE + "/secret/constructor")).status == 404
            assert not page.problems, page.problems

        async def words():
            page = await tab("/glossary")
            find = page.get_by_label("Find a word")
            await find.fill("overfit")
            await expect(page.get_by_text("1 word", exact=True)).to_be_visible()
            await page.get_by_role("link", name="Decision tree").click()
            await page.wait_for_url("**/learn/decision-tree")
            await page.goto(BASE + "/glossary", wait_until="networkidle")
            await find.fill("zzzz")
            await expect(page.get_by_text("No word matches. Try a shorter one.")).to_be_visible()
            for path in ("/practice", "/lab", "/lab/cleaning", "/lab/ensembling", "/playbook", "/playbook/checklist", "/playbook/metrics", "/playbook/notebooks", "/winners"):
                await page.goto(BASE + path, wait_until="networkidle")
                await expect(page.get_by_role("heading", name="What do I do here?"), path).to_be_visible()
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
            await page.locator("#deeper > summary").click()
            await page.get_by_label("Income decides almost every neighbour").check()
            await expect(page.get_by_text("Right.")).to_be_visible()
            await page.get_by_role("button", name="Mark lesson as done").click()
            await expect(page.get_by_role("button", name="Lesson done")).to_be_visible()
            await page.evaluate("scrollTo(0,0)")
            await page.screenshot(path=f"{OUT}/lesson.png", full_page=True)
            assert not page.problems, page.problems

        async def easy():
            """Every lesson with the easy first part: pictures, mission, questions and the way back to the map."""
            async def act(page, kind, label, value=None):
                if kind == "slide":  # arrow keys, left when negative
                    await page.get_by_role("slider", name=label).focus()
                    for _ in range(abs(value)):
                        await page.keyboard.press("ArrowRight" if value > 0 else "ArrowLeft")
                elif kind == "pick":
                    await page.locator("#try").get_by_role("combobox", name=label).select_option(label=value)
                elif kind == "tick":
                    await page.get_by_label(label).set_checked(value is not False)
                else:
                    await page.locator("#try").get_by_role("button", name=label).click()
            async def one(slug, moves):
                page = await tab(f"/learn/{slug}")
                seen = {}
                for i in (0, 1, 2, 3, 4, 3, 1):  # down, then back up
                    await page.evaluate("i => { const r = document.querySelectorAll('[data-step]')[i].getBoundingClientRect(); scrollBy({ top: r.top + r.height / 2 - innerHeight * 0.68, behavior: 'instant' }) }", i)
                    await expect(page.locator("[data-step][data-on]")).to_have_attribute("data-step", str(i))
                    last, picture = None, ""
                    await page.wait_for_timeout(500)
                    while picture != last:  # wait until the picture has come to rest, also on a busy computer
                        last = picture
                        await page.wait_for_timeout(200)
                        picture = (await page.locator("#see svg").first.inner_html()).replace("<!-- -->", "")  # marks React leaves in text from the server
                    assert seen.setdefault(i, picture) == picture, f"{slug}: step {i} looks different on the way back"
                assert len(set(seen.values())) == 5, f"{slug}: the picture does not change at every step"
                await expect(page.get_by_text("Mission done")).to_have_count(0)
                for move in moves:
                    await act(page, *move)
                await expect(page.get_by_text("Mission done"), slug).to_be_visible(timeout=20_000)
                await page.locator("#see .term, #try .term").first.click()
                await expect(page.locator(".meaning:popover-open")).to_have_count(1)
                await page.keyboard.press("Escape")
                await expect(page.locator(".meaning:popover-open")).to_have_count(0)
                check = page.locator("#check")
                await answer_all(check, 5)
                await expect(check.get_by_text("right on the first try")).to_be_visible()
                await expect(page.get_by_role("button", name="Lesson done")).to_be_visible()
                if slug == "linear-regression":
                    await expect(page.get_by_role("link", name="Next: Logistic regression")).to_be_visible()
                assert not page.problems, (slug, page.problems)
                await page.context.close()
            part, parts = map(int, os.environ.get("PART", "1/1").split("/"))
            only = os.environ.get("ONLY", "").split()
            mine = [x for x in MISSIONS.items() if not only or x[0] in only][part - 1::parts]
            for i in range(0, len(mine), 3):
                await asyncio.gather(*(one(*x) for x in mine[i:i + 3]))

        async def labs():
            page = await tab("/learn/lightgbm")
            await page.screenshot(path=f"{OUT}/lightgbm.png", full_page=True)
            assert not page.problems, page.problems
            part, parts = map(int, os.environ.get("PART", "1/1").split("/"))  # PART=2/3 checks the second third of the lessons
            mine = SLUGS[part - 1::parts]
            for i in range(0, len(mine), 3):
                pages = await asyncio.gather(*(tab(f"/learn/{s}") for s in mine[i:i + 3]))
                for s, page in zip(mine[i:i + 3], pages):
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
            for case in ("churn", "prices", "loan", "fraud", "segments", "reviews", "sales", "images", "sounds", "shop", "network", "tremor"):
                mine = open(f"{OUT}/practice/{case}-solution/submission.csv", encoding="utf8").read()
                r = await (await page.request.post(f"{BASE}/api/practice/{case}/score", data=mine, headers={"Content-Type": "text/csv"})).json()
                want = json.load(open("research/cases/scripts.json"))[case]["solution"]
                assert "private" not in r and abs(r["public"] - want["public"]) < 1e-4, (case, r, want)
                opened = await (await page.request.post(f"{BASE}/api/practice/{case}/reveal", data={"sealed": [r["sealed"]]})).json()
                assert abs(opened["mine"][0] - want["private"]) < 1e-4, (case, opened["mine"], want)
            for path in ("/api/practice/segments/files/train.csv", "/api/practice/churn/files/answers.json", "/api/practice/..%2F..%2Fcontent/files/train.csv", "/api/practice/nope/files/train.csv"):
                assert (await page.request.get(BASE + path)).status == 404, path
            assert (await page.request.post(f"{BASE}/api/practice/churn/score", data="x" * 3_100_000, headers={"Content-Type": "text/csv"})).status == 413
            stranger = await b.new_context()
            assert (await stranger.request.get(BASE + "/api/practice/churn/files/train.csv")).status == 401
            assert (await stranger.request.post(BASE + "/api/practice/churn/score", data=good)).status == 401
            assert (await stranger.request.post(BASE + "/api/practice/churn/reveal", data={"sealed": []})).status == 401
            assert (await stranger.request.get(BASE + "/api/notebooks/tabular.ipynb")).status == 401
            for bad in ({"sealed": ["x"]}, {"sealed": "x"}, {"sealed": ["x"] * 100}, {}):
                assert (await page.request.post(BASE + "/api/practice/churn/reveal", data=bad)).status in (400, 413, 422), bad
            await expect(page.get_by_text("hidden", exact=True)).to_be_visible()
            await page.get_by_role("button", name="End the practice").click()
            await expect(page.get_by_role("cell", name="0.5000")).to_have_count(2)
            await page.get_by_text("Show the worked solution").click()
            await page.screenshot(path=f"{OUT}/practice-churn.png", full_page=True)
            expected = {"Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)"}
            assert not set(page.problems) - expected, page.problems
            for path in ("/practice", "/practice/prices", "/practice/loan", "/practice/fraud", "/practice/segments", "/practice/reviews", "/practice/sales", "/practice/images", "/practice/sounds", "/practice/shop", "/practice/network", "/practice/tremor", "/practice/data/cancer", "/practice/data/wine", "/practice/data/diabetes"):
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

        async def cleaning():
            page = await tab("/lab/cleaning")
            main = page.locator("main")
            await expect(main.locator("ins").first).to_be_visible()
            await page.get_by_label("Your text").fill("The battrey is gr8 <b>now</b>\n\n漢字 👩‍👩‍👧 " + "é" * 400)
            await expect(main.locator("ins", has_text="battery")).to_be_visible()
            await page.get_by_role("checkbox", name="Repair typing mistakes").uncheck()
            await expect(main.locator("ins", has_text="battery")).to_have_count(0)
            assert "def repair" not in await main.locator("pre").inner_text()
            await page.get_by_label("Your text").fill("")
            await expect(main.get_by_text("Nothing to clean yet")).to_be_visible()
            await page.screenshot(path=f"{OUT}/cleaning-empty.png")
            await page.get_by_role("button", name="Back to the example").click()
            await page.screenshot(path=f"{OUT}/cleaning.png", full_page=True)
            await page.get_by_role("button", name="Table", exact=True).click()
            await expect(main.get_by_role("columnheader", name="price_was_empty")).to_be_visible()
            async with page.expect_download() as d:
                await page.get_by_role("button", name="Download clean.csv").click()
            text = open(await (await d.value).path(), encoding="utf8").read()
            assert text.startswith("id,brand,price,battery_pct,city,screen_cm,") and "2400000" in text, text
            await page.screenshot(path=f"{OUT}/cleaning-table.png", full_page=True)
            await page.locator("main input[type=file]").set_input_files({"name": "odd.csv", "mimeType": "text/csv", "buffer": b"a;b\n<img src=x onerror=alert(1)>;=1+1\n;"})
            await expect(main.get_by_role("cell", name="<img src=x onerror=alert(1)>")).to_be_visible()
            assert 'sep=";"' in await main.locator("pre").inner_text()
            assert not page.problems, page.problems

        async def own_data():
            page = await tab("/practice/your-data")
            sent = []
            page.on("request", lambda r: sent.append((r.method, r.url)) if r.method != "GET" else None)
            main, files = page.locator("main"), page.locator("main input[type=file]")
            await files.nth(0).set_input_files("data/cases/tremor/train.csv")
            await expect(main.get_by_text("Keep each patient in one fold")).to_be_visible(timeout=20_000)
            await expect(main.get_by_text("Add the test file and this page can check it")).to_be_visible()
            await files.nth(1).set_input_files("data/cases/tremor/test.csv")
            await expect(main.get_by_text("Almost no value of patient")).to_be_visible(timeout=20_000)
            assert await files.nth(1).evaluate("e => e.files[0].name") == "test.csv"
            assert "StratifiedGroupKFold" in await main.locator("pre").inner_text()
            await page.screenshot(path=f"{OUT}/your-data.png", full_page=True)
            for target in ("heart_rate", "device", "patient", "Nothing, only explore"):
                await page.get_by_label("What do you want to predict?").select_option(label=target)
                await page.wait_for_timeout(300)
            await expect(main.get_by_text("Nothing to split")).to_be_visible()
            await files.nth(0).set_input_files("data/cases/sales/train.csv")
            await expect(main.get_by_text("By time, along date")).to_be_visible(timeout=20_000)
            long = "a very long column name that somebody typed into a spreadsheet once"
            rows = "\n".join(f'{i},"{"Ω漢字🙂" * 9}",{i % 2},,{"x" * 300 if i % 5 else ""}' for i in range(60))
            await files.nth(0).set_input_files({"name": "worst " + "n" * 120 + ".csv", "mimeType": "text/csv", "buffer": f"id,{long},target,empty,wide\n{rows}\n".encode()})
            await expect(main.get_by_text("5 folds, repeated 5 times")).to_be_visible(timeout=20_000)
            await page.set_viewport_size({"width": 320, "height": 700})
            assert await page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "your-data scrolls sideways at 320"
            await page.screenshot(path=f"{OUT}/your-data-worst.png", full_page=True)
            await page.set_viewport_size({"width": 1440, "height": 860})
            await files.nth(0).set_input_files({"name": "blank.csv", "mimeType": "text/csv", "buffer": b""})
            await expect(main.get_by_role("alert")).to_contain_text("No table was found")
            assert not sent, sent  # the file never leaves the browser
            assert not page.problems, page.problems

        async def validation():
            page = await tab("/learn/leakage")
            await page.get_by_label("Keep a column that is filled in afterwards").check()
            await expect(page.get_by_text("You would be fooled by")).to_be_visible()
            for name in ("Half the rows were pasted twice", "Keep a column that is filled in afterwards"):
                await page.get_by_label(name).uncheck()
            await expect(page.get_by_text("The promise holds")).to_be_visible()
            page2 = await tab("/learn/leaderboard")
            before = await page2.locator("#lab").locator("..").inner_text()
            await page2.get_by_role("button", name="Run another competition").click()
            assert await page2.locator("#lab").locator("..").inner_text() != before
            assert not page.problems + page2.problems, page.problems + page2.problems

        async def timed():
            page = await tab("/practice/churn/timed")
            await page.screenshot(path=f"{OUT}/timed-start.png", full_page=True)
            await page.get_by_role("button", name="Start the clock").click()
            await expect(page.get_by_role("timer")).to_contain_text("1 h 59 min")
            await expect(page.get_by_text("Team 1", exact=True)).to_be_visible()
            html = await page.content()
            assert "K-nearest neighbours, 25" not in html, "the board tells what a team did before the end"
            upload = page.locator("input[type=file]")
            async def send(name, body):
                await upload.set_input_files({"name": name, "mimeType": "text/csv", "buffer": body.encode()})
                await expect(page.get_by_role("cell", name=name, exact=True)).to_be_visible()
            sample = await (await page.request.get(BASE + "/api/practice/churn/files/sample_submission.csv")).text()
            await send("constant.csv", sample)
            await send("solution.csv", open(f"{OUT}/practice/churn-solution/submission.csv", encoding="utf8").read())
            await expect(page.get_by_text("2 of 5 submissions used")).to_be_visible()
            await page.get_by_label("Final pick: constant.csv").check()
            await page.reload(wait_until="networkidle")
            await expect(page.get_by_label("Final pick: constant.csv")).to_be_checked()
            await page.screenshot(path=f"{OUT}/timed-run.png", full_page=True)
            for i in range(3):
                await send(f"again-{i}.csv", sample)
            await expect(upload).to_be_disabled()
            # Move the start two hours back: the run must end by itself.
            await page.evaluate("() => { const k = 'ml:timed:churn', s = JSON.parse(localStorage[k]); s.run.start -= 7200000; localStorage[k] = JSON.stringify(s) }")
            await page.reload(wait_until="networkidle")
            await expect(page.get_by_text("Time is up")).to_be_visible()
            # Signed out at the worst moment: the page says so, and the run is still there after signing in again.
            await page.context.clear_cookies()
            await page.get_by_role("button", name="Open the private board").click()
            await expect(page.get_by_text("You are signed out")).to_be_visible()
            await page.context.add_cookies(cookies)
            page.problems[:] = [x for x in page.problems if "401" not in x]
            await page.reload(wait_until="networkidle")
            await expect(page.get_by_text("5 of 5 submissions used")).to_be_visible()
            await page.get_by_role("button", name="Open the private board").click()
            await expect(page.get_by_role("heading", name=re.compile(r"You finished \d+ of \d+"))).to_be_visible()
            await expect(page.get_by_text("Your best private file was solution.csv")).to_be_visible()
            await expect(page.get_by_role("cell", name="Naive Bayes", exact=True)).to_be_visible()
            await page.screenshot(path=f"{OUT}/timed-end.png", full_page=True)
            await page.get_by_role("button", name="Start another run").click()
            await expect(page.get_by_text("Earlier runs")).to_be_visible()
            await page.evaluate("() => { localStorage['ml:timed:churn'] = '{\"run\":{\"start\":\"x\"},\"past\":[]}' }")
            await page.reload(wait_until="networkidle")
            await expect(page.get_by_role("button", name="Start the clock")).to_be_visible()
            await page.get_by_role("button", name="Start the clock").click()
            await page.get_by_role("button", name="End now").click()
            await page.get_by_role("button", name="Yes, end the run").click()
            await expect(page.get_by_text("You sent no file")).to_be_visible()
            assert not page.problems, page.problems

        async def playbook():
            page = await tab("/playbook")
            await expect(page.get_by_role("link", name="LightGBM")).to_be_visible()
            await page.screenshot(path=f"{OUT}/playbook.png", full_page=True)
            await page.get_by_label("What do you have?").select_option("text")
            await page.get_by_label("Do you have a GPU?").select_option("yes")
            await expect(page.get_by_role("link", name="Text with a transformer")).to_be_visible()
            await page.get_by_label("What do you have?").select_option("shop")
            await expect(page.get_by_text("outside tables, text")).to_be_visible()
            assert not page.problems, page.problems
            page = await tab("/playbook/checklist")
            await page.get_by_label("You start on").fill("2027-01-01")
            await page.get_by_label("The competition ends on").fill("2026-12-01")
            await expect(page.get_by_text("The end must be after the start")).to_be_visible()
            await page.get_by_label("The competition ends on").fill("2027-03-02")
            await expect(page.get_by_text("60 days")).to_be_visible()
            box = page.locator("main input[type=checkbox]").first
            await box.check()
            await page.reload(wait_until="networkidle")
            await expect(box).to_be_checked()
            await page.screenshot(path=f"{OUT}/checklist.png", full_page=True)
            await page.get_by_role("button", name="Start a new competition").click()
            await page.get_by_role("button", name="Yes, untick all").click()
            await expect(box).not_to_be_checked()
            assert not page.problems, page.problems
            page = await tab("/playbook/metrics")
            await page.get_by_role("slider", name="Your guess").fill("10")
            await page.get_by_role("combobox", name="Metric").select_option("mae")
            await expect(page.get_by_text("Lowest possible, at 6.0")).to_be_visible()
            auc = page.locator("dt", has_text="ROC AUC").locator("xpath=following-sibling::dd")
            before = await auc.inner_text()
            await page.get_by_role("slider", name="Confidence").fill("3")
            assert await auc.inner_text() == before, "stretching must not change the order"
            await page.screenshot(path=f"{OUT}/metrics.png", full_page=True)
            assert not page.problems, page.problems
            page = await tab("/playbook/notebooks")
            for name in ("tabular", "text", "transformer", "images", "forecast", "ensemble"):
                r = await page.request.get(f"{BASE}/api/notebooks/{name}.ipynb")
                book = await r.json()
                assert r.status == 200 and book["nbformat"] == 4, name
                json.dump(book, open(f"{OUT}/{name}.ipynb", "w", encoding="utf8"))
            for bad in ("nope.ipynb", "tabular.py", "..%2F..%2Fpackage.json", "tabular"):
                assert (await page.request.get(f"{BASE}/api/notebooks/{bad}")).status == 404, bad
            await page.get_by_text("Read the code here").first.click()
            await page.screenshot(path=f"{OUT}/notebooks.png")
            assert not page.problems, page.problems

        async def ensembling():
            page = await tab("/lab/ensembling")
            await page.get_by_role("button", name="Add the best next model").click()
            await expect(page.get_by_text("0 / 5")).to_be_visible()  # one copy of the best model is no better than itself
            await page.get_by_role("button", name="Climb to the top").click()
            await expect(page.get_by_text("Nothing lowers the error any more")).to_be_visible()
            await page.get_by_role("button", name="Open the test rows").click()
            await expect(page.get_by_text("Blend, on the test rows")).to_be_visible()
            await page.screenshot(path=f"{OUT}/ensembling.png", full_page=True)
            for name in ("loan", "diabetes"):
                await page.get_by_label("Dataset").select_option(name)
                await page.get_by_role("button", name="Climb to the top").click()
                await page.get_by_role("button", name="Open the test rows").click()
                await page.screenshot(path=f"{OUT}/ensembling-{name}.png")
            assert not page.problems, page.problems

        async def menu():
            page = await tab("/learn", viewport={"width": 360, "height": 740}, has_touch=True, is_mobile=True)
            await page.get_by_role("button", name="More").click()
            await page.screenshot(path=f"{OUT}/menu.png")
            await page.get_by_role("link", name="Playbook").click()
            await page.wait_for_url("**/playbook")
            await expect(page.locator("#more")).to_be_hidden()
            assert not page.problems, page.problems

        async def phone():
            for path in ("/playbook", "/playbook/checklist", "/playbook/metrics", "/playbook/notebooks", "/lab/ensembling", "/practice/churn/timed", "/", "/roadmap", "/roadmap?area=features", "/quiz/validation", "/review", "/glossary", "/secret/validation", "/secret/ensembling", "/learn", "/learn/knn", "/learn/ridge", "/learn/naive-bayes", "/learn/logistic-regression", "/learn/random-forest", "/learn/linear-regression", "/learn/k-means", "/learn/pca", "/learn/tfidf", "/learn/cnn", "/learn/lag-features", "/learn/graph-networks", "/learn/leakage", "/learn/time-splits", "/learn/scaling", "/learn/encoding", "/learn/text-cleanup", "/learn/leaderboard", "/lab", "/lab/cleaning", "/practice/your-data", "/practice/tremor", "/practice", "/practice/loan", "/practice/segments", "/practice/reviews", "/practice/images", "/practice/network", "/practice/data/cancer"):
                page = await tab(path, viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
                wide = await page.evaluate("[...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('pre, .overflow-x-auto, .sr-only, [class*=sr-only]')).slice(0,3).map(e => e.outerHTML.slice(0,120))")
                assert not wide, (path, wide)
                assert await page.evaluate("document.documentElement.scrollWidth <= innerWidth && innerWidth === 390"), f"{path} scrolls sideways"
                await page.screenshot(path=f"{OUT}/phone{re.sub(r'[/?=]', '-', path)}.png", full_page=True)
                assert not page.problems, page.problems

        async def first_table():
            page = await tab("/")
            await page.get_by_role("link", name="Start").first.click()
            await expect(page.get_by_role("heading", name="Your first table")).to_be_visible()
            ask = page.locator("main h2").first
            await page.get_by_role("button", name="Bottle 3").click()
            await page.get_by_role("button", name="Next step").click()
            await expect(ask).to_be_focused()
            await page.get_by_role("button", name="Alcohol").click()
            await expect(page.get_by_text("Not quite.")).to_be_visible()
            await page.get_by_role("button", name="Colour").press("Enter")
            await page.get_by_role("button", name="Next step").click()
            await page.get_by_role("button", name="Grower").click()
            await page.get_by_role("button", name="Next step").click()
            await page.get_by_role("button", name="Grower B").click()
            await page.get_by_role("button", name="Finish").click()
            await expect(page.get_by_text("all 55 bottles")).to_be_visible()
            assert "stop:/practice/data/wine" in await page.evaluate("localStorage.getItem('ml:progress')")
            await page.get_by_role("link", name="Next: What a score measures").click()
            await page.wait_for_url("**/playbook/metrics")
            assert not page.problems, page.problems
            page = await tab("/practice/data/wine")
            await page.locator("#deeper > summary").click()
            await expect(page.get_by_text("more than two names")).to_be_visible()
            await expect(page.get_by_text("Average target in each range")).to_have_count(0)
            assert not page.problems, page.problems

        async def indonesian():
            page = await tab("/learn/knn")
            await page.get_by_role("button", name="Indonesia").click()
            await expect(page.locator("html")).to_have_attribute("lang", "id", timeout=15_000)
            await page.locator("#deeper > summary").click()
            await expect(page.get_by_role("heading", name="Tiga eksperimen")).to_be_visible(timeout=15_000)
            left = await page.evaluate("(() => { const m = document.querySelector('main').cloneNode(true); m.querySelectorAll('a, pre, code').forEach(e => e.remove()); return m.textContent })()")
            assert not re.search(r"\b(the|which|your|with)\b", left, re.I), "English left on the Indonesian page"
            await expect(page.locator("html")).to_have_attribute("lang", "id")

        cases = {
            "3d story": lambda: story("story"),
            "3d story, phone, reduced motion": lambda: story("pstory", viewport={"width": 390, "height": 844}, reduced_motion="reduce"),
            "roadmap, saved progress, search": lambda: roadmap(),
            "first table": lambda: first_table(), "quiz": lambda: quiz(), "hidden stops": lambda: secrets(), "word list": lambda: words(),
            "winners": lambda: winners(),
            "lesson": lambda: lesson(),
            "easy lessons": lambda: easy(),
            "every lesson": lambda: labs(),
            "practice": lambda: practice(),
            "experiment lab": lambda: lab(),
            "cleaning desk": lambda: cleaning(),
            "your own data": lambda: own_data(),
            "validation labs": lambda: validation(),
            "timed run": lambda: timed(),
            "playbook": lambda: playbook(),
            "ensembling lab": lambda: ensembling(),
            "menu": lambda: menu(),
            "phone width": lambda: phone(),
            "indonesian": lambda: indonesian(),
        }
        cases = {k: v for k, v in cases.items() if not sys.argv[1:] or k in sys.argv[1:]}
        results = await asyncio.gather(*(v() for v in cases.values()), return_exceptions=True)
        await b.close()
    for name, r in zip(cases, results):
        print("PASS" if r is None else "FAIL", name)
        if r is not None:
            traceback.print_exception(r, limit=-1)
    sys.exit(any(r is not None for r in results))

asyncio.run(main())
