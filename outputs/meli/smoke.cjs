if (
  !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(process.env.SITE_URL) ||
  !process.env.TEST_ADMIN_PASSWORD ||
  process.env.DISPOSABLE_DATABASE !== "yes"
)
  throw Error("Use only on an isolated local test server");
const { chromium } = require("playwright"),
  assert = require("assert");
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await b.newPage(),
      url = process.env.SITE_URL;
    p.on("pageerror", (e) => console.log(e.message.slice(0, 150)));
    p.setDefaultTimeout(15000);
    await p.goto(url);
    await p.waitForTimeout(1500);
    for (const width of [1440, 375, 390, 430, 768, 1024, 1920]) {
      await p.setViewportSize({ width, height: width > 1000 ? 900 : 844 });
      await p.waitForTimeout(160);
      console.log(
        width,
        await p.evaluate(() => [
          document.documentElement.scrollWidth,
          document.querySelector(".actions").offsetHeight,
          document.querySelectorAll(".hero .scene img").length,
        ]),
      );
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await p.emulateMedia({ reducedMotion: "reduce" });
    const post = async (action, data) => {
      const res = await p.request.post(url + "/api", {
        headers: { Origin: url },
        data: { action, data },
      });
      return [res.status(), await res.json()];
    };
    assert.equal((await post("dashboard"))[0], 401);
    const date = new Date(
      Date.now() + 86400000 * (2 + Math.floor(Math.random() * 100)),
    )
      .toISOString()
      .slice(0, 10);
    await p.locator("[name=date]").fill(date);
    await p.locator("[name=area]").selectOption("Tarraca");
    await p.locator("[name=guests]").selectOption("10");
    await p.locator(".times button").first().click();
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    await click("Vazhdo");
    await p.locator("[name=name]").fill("Test Meli");
    await p.locator("[name=phone]").fill("044000000");
    await click("Vazhdo");
    await click("Konfirmo rezervimin");
    await p.locator('a[href*="/anulo"]').waitFor();
    const cancel = await p.locator('a[href*="/anulo"]').getAttribute("href");
    const data = {
      date,
      area: "Tarraca",
      guests: 10,
      time: "11:30",
      name: "Test Meli",
      phone: "044000000",
    };
    assert.equal((await post("book", data))[0], 409);
    assert.equal((await post("book", { ...data, date: "2020-01-01" }))[0], 409);
    assert.equal((await post("book", { ...data, time: "23:00" }))[0], 409);
    console.log("Booked, overlap, past and closed passed");
    await p.goto(url + "/admin");
    await p.locator("[name=password]").fill(process.env.TEST_ADMIN_PASSWORD);
    await click("Hyr");
    await p
      .locator(".entry")
      .filter({ hasText: date.split("-").reverse().join(".") })
      .first()
      .click();
    await p.locator("[name=status]").selectOption("1");
    await click("Ruaj");
    await p.getByText("Rezervimi u ruajt").waitFor();
    console.log("staff confirmed");
    await p.goto(url + cancel);
    await click("Konfirmo anulimin");
    await p.getByText("Rezervimi u anulua.").waitFor();
    assert.equal((await post("cancel", cancel.split("#")[1]))[0], 400);
    const results = await Promise.all([post("book", data), post("book", data)]);
    assert.deepEqual(results.map((r) => r[0]).sort(), [200, 409]);
    await post("cancel", results.find((r) => r[0] == 200)[1].token);
    console.log("Cancellation, replay, concurrency passed");
    await p.goto(url + "/menyja");
    console.log("menu", await p.locator("article").count());
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    await b.close();
  }
})();

