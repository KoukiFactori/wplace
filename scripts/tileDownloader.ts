import puppeteer from "puppeteer-core"
import { readFileSync } from "node:fs";

import { writeFile } from "node:fs/promises";
import { setTimeout } from "node:timers/promises";

const links = JSON.parse(readFileSync("./map.json", "ascii"))

const browser = await puppeteer.launch({
    headless: false,
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe"
});
const page = await browser.newPage();

for (const link of links) {
    try {
        const res = await page.goto(link, { timeout: 2000 });
        if (res.status() === 404) throw null;

        console.log(`[Writing data] ${link}`);
        await writeFile(`maps/source/${link.split("/").slice(-2).join("-")}`, await res.buffer());
    } catch {
        console.error(`[No data] ${link}`);
    }

    await setTimeout(1000); // Slow the loop to prevent ratelimit by cloudflare
}