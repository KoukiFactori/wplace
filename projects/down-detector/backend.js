import polka from "polka";
import puppeteer from "puppeteer-core";
import serve from "serve-static";

const browser = await puppeteer.launch({
  headless: false,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});

const page = await browser.newPage();

let cache = {
  lastValue: 0,
  fetchedAt: Date.now() - 1e3 * 10, // Expire cache at the start
};

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 */
async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");

  if (Date.now() - cache.fetchedAt < 1e3 * 10) {
    console.log("[LOG] Replying using cache");

    const payload = JSON.stringify({
      status: cache.lastValue,
    });

    return res.end(payload);
  }

  try {
    const pageRes = await page.goto("https://backend.wplace.live/health", {
      timeout: 2000,
    });

    cache = {
      fetchedAt: Date.now(),
      lastValue: pageRes.status(),
    };

    console.log("[LOG] Cache expired, response from live");

    const payload = JSON.stringify({
      status: cache.lastValue,
    });

    return res.end(payload);
  } catch (err) {
    console.log("[ERR] Error while fetching: ", err.message);
    cache = {
      fetchedAt: Date.now(),
      lastValue: 502,
    };

    console.log(
      "[LOG] Cache expired but live doesn't respond, replying with 502"
    );
    return res.end(
      JSON.stringify({
        status: 502,
      })
    );
  }
}

polka().use(serve("./static")).get("/health", handler).listen(process.env.HTTP_PORT);
