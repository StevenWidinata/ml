"""Browser checks for the login. Start tests/e2e/server.mjs first, then run this."""
import asyncio, os, sys, traceback
from playwright.async_api import async_playwright, expect

BASE = os.environ.get("BASE", "http://localhost:3210")
OUT = "test-output"
RUN = os.getpid()  # a fresh address per run, or the lockout test would still be locked
os.makedirs(OUT, exist_ok=True)


async def open_login(browser, ip, lit=True, **options):
    options.setdefault("viewport", {"width": 1440, "height": 860})
    context = await browser.new_context(extra_http_headers={"x-vercel-forwarded-for": f"{ip}-{RUN}"}, **options)
    page = await context.new_page()
    page.problems = []
    page.on("console", lambda m: page.problems.append(m.text) if m.type in ("error", "warning") and "GL Driver" not in m.text else None)
    page.on("pageerror", lambda e: page.problems.append(str(e)))
    await page.goto(BASE + "/login", wait_until="networkidle")
    if lit:
        await page.get_by_role("button", name="Turn on the lamp").click()
        await expect(page.get_by_label("Username")).to_be_visible()
    return page


async def submit(page, user, password):
    await page.get_by_label("Username").fill(user)
    await page.get_by_label("Password", exact=True).fill(password)
    await page.get_by_label("Password", exact=True).press("Enter")


async def signed_out_gates(b):
    context = await b.new_context()
    for path in ["/", "/roadmap", "/learn", "/learn/knn", "/anything"]:
        r = await context.request.get(BASE + path, max_redirects=0)
        assert r.status in (307, 308), (path, r.status)
        assert "Repair the rows" not in await r.text()
    assert (await context.request.get(BASE + "/api/x", max_redirects=0)).status == 401
    r = await context.request.get(BASE + "/", headers={"cookie": "ml_session=e30.AAAA"}, max_redirects=0)
    assert r.status == 307
    r = await context.request.get(BASE + "/", headers={"rsc": "1", "next-router-prefetch": "1", "purpose": "prefetch"}, max_redirects=0)
    assert "Repair the rows" not in await r.text(), "prefetch bypasses the gate"
    r = await context.request.get(BASE + "/login")
    assert "noindex" in r.headers["x-robots-tag"] and "nonce-" in r.headers["content-security-policy"]


async def right_login(b):
    page = await open_login(b, "10.0.0.1")
    await page.get_by_role("button", name="Turn off the lamp").click()
    await page.get_by_role("button", name="Turn on the lamp").click()
    # Go to the password the moment the form wakes up, before the delayed autofocus.
    await page.evaluate("""() => new Promise((done) => {
        const form = document.querySelector('form.' + CSS.escape(document.querySelector('#username').form.className.split(' ')[0]));
        const look = () => form.inert ? requestAnimationFrame(look) : (document.querySelector('#password').focus(), done());
        look();
    })""")
    await page.wait_for_timeout(500)
    await expect(page.get_by_label("Password", exact=True)).to_be_focused()
    await submit(page, "tester", "throwaway-pass")
    await expect(page.get_by_role("heading", name="Every dot is one row of data")).to_be_visible()
    cookie = [c for c in await page.context.cookies() if c["name"] == "ml_session"][0]
    assert cookie["httpOnly"] and cookie["secure"] and cookie["sameSite"] == "Lax"
    await page.screenshot(path=f"{OUT}/home.png")
    await page.get_by_role("button", name="Indonesia").click()
    await expect(page.get_by_role("heading", name="Tiap titik adalah satu baris data")).to_be_visible()
    await page.get_by_role("button", name="Keluar").click()
    await page.wait_for_url("**/login")
    r = await page.context.request.get(BASE + "/", max_redirects=0)
    assert r.status == 307
    assert not page.problems, page.problems


async def wrong_login(b, ip, user, password, shoot=False):
    page = await open_login(b, ip)
    if shoot:
        await page.wait_for_timeout(700)
        await page.screenshot(path=f"{OUT}/lit.png")
    await submit(page, user, password)
    await page.wait_for_selector("[data-flying]", state="attached")
    if shoot:
        for i, wait in enumerate([60, 260, 260, 180, 200]):
            await page.wait_for_timeout(wait)
            await page.screenshot(path=f"{OUT}/fling-{i}.png")
    await expect(page.locator("#login-message")).to_have_text("Wrong username or password. Type it again")
    field = page.get_by_label("Password", exact=True)
    await expect(field).to_have_value("")
    await expect(field).to_be_focused()
    await page.wait_for_selector("[data-flying]", state="detached")
    assert await page.get_by_label("Username").input_value() == user
    assert not page.problems, page.problems


async def lockout(b):
    page = await open_login(b, "10.0.0.4")
    for i in range(5):
        await submit(page, "tester", f"nope-{i}")
        await expect(page.locator("#login-message")).to_contain_text("Wrong username")
        await page.wait_for_selector("[data-flying]", state="detached")
    await submit(page, "tester", "throwaway-pass")
    await expect(page.locator("#login-message")).to_contain_text("Too many tries")


async def no_answer(b):
    """The firewall's refusal and a lost connection need different advice. Neither judged the password, so it stays."""
    page = await open_login(b, "10.0.0.8", viewport={"width": 320, "height": 700})
    async def answer(kind):
        async def handle(route):
            if route.request.method != "POST": await route.continue_()
            elif kind == "limit": await route.fulfill(status=429, content_type="text/plain", body="Too Many Requests")
            else: await route.abort()
        await page.unroute("**/login")
        await page.route("**/login", handle)
        await submit(page, "tester", "throwaway-pass")
    await answer("limit")
    await expect(page.locator("#login-message")).to_contain_text("Wait a minute")
    await expect(page.get_by_label("Password", exact=True)).to_have_value("throwaway-pass")
    await page.screenshot(path=f"{OUT}/refused.png")
    assert await page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    await answer("offline")
    await expect(page.locator("#login-message")).to_contain_text("Could not reach the server")


async def keyboard_and_cord(b):
    page = await open_login(b, "10.0.0.5", lit=False)
    await page.wait_for_timeout(300)
    await page.screenshot(path=f"{OUT}/dark.png")
    assert not await page.get_by_label("Username").is_visible()
    cord = page.get_by_role("button", name="Turn on the lamp")
    await cord.focus()
    await page.keyboard.press("Enter")
    await expect(page.get_by_label("Username")).to_be_focused()
    box = await page.get_by_role("button", name="Turn off the lamp").bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y + 40, steps=5); await page.mouse.up()
    await expect(page.get_by_label("Username")).to_be_hidden()
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y + 10, steps=3); await page.mouse.up()
    await page.wait_for_timeout(200)
    assert not await page.get_by_label("Username").is_visible(), "a short tug should not switch it"


async def reduced_motion(b):
    page = await open_login(b, "10.0.0.6", reduced_motion="reduce")
    await submit(page, "tester", "nope")
    await expect(page.locator("#login-message")).to_contain_text("Wrong username")
    assert await page.locator("[data-flying]").count() == 0


async def phone(b):
    page = await open_login(b, "10.0.0.7", viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    await page.wait_for_timeout(700)
    await page.screenshot(path=f"{OUT}/phone.png")
    assert await page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    await submit(page, "tester", "throwaway-pass")
    await expect(page.get_by_role("heading", name="Every dot is one row of data")).to_be_visible()
    await page.screenshot(path=f"{OUT}/phone-home.png")


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        cases = {
            "signed out gates": signed_out_gates(b),
            "right login, language, sign out": right_login(b),
            "wrong password": wrong_login(b, "10.0.0.2", "tester", "not-the-password", True),
            "wrong username": wrong_login(b, "10.0.0.3", "someone", "throwaway-pass"),
            "lockout": lockout(b),
            "refused or offline": no_answer(b),
            "keyboard and cord": keyboard_and_cord(b),
            "reduced motion": reduced_motion(b),
            "phone": phone(b),
        }
        results = await asyncio.gather(*cases.values(), return_exceptions=True)
        await b.close()
    for name, r in zip(cases, results):
        print("PASS" if r is None else "FAIL", name)
        if r is not None:
            traceback.print_exception(r, limit=-2)
    sys.exit(any(r is not None for r in results))

asyncio.run(main())
