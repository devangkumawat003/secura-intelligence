// Render boards locally (no canvas runtime; x-dc markup is plain HTML) at 1440 wide.
// Usage: NODE_PATH=<repo>/node_modules node measure.cjs [--shot] V8_A.dc.html V8_B.dc.html ...   (no names = all)
// Writes heights into gen8/heights.json; --shot saves gen8/preview/<name>.jpg (first 2400px).
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "canvas8", "project");
const args = process.argv.slice(2); const shot = args.includes("--shot");
let names = args.filter(a => a.endsWith(".dc.html")); if (!names.length) names = fs.readdirSync(dir).filter(f => f.endsWith(".dc.html"));
const hf = path.join(__dirname, "heights.json"); const heights = fs.existsSync(hf) ? JSON.parse(fs.readFileSync(hf, "utf8")) : {};
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  for (const n of names) {
    let html = fs.readFileSync(path.join(dir, n), "utf8").replace(/min-height: \d+px; display: flex; flex-wrap: wrap; align-items: stretch/, "display: flex; flex-wrap: wrap; align-items: stretch");
    html = html.replace('<script src="./support.js"></script>', "");
    await p.setContent(html, { waitUntil: "load" }); await p.waitForTimeout(300);
    const h = await p.evaluate(() => Math.ceil(document.body.scrollHeight));
    const over = await p.evaluate(() => document.documentElement.scrollWidth > 1441);
    heights[n] = h; console.log(n, h, over ? "OVERFLOW" : "");
    if (shot) await p.screenshot({ path: path.join(__dirname, "preview", n.replace(".dc.html", ".jpg")), clip: { x: 0, y: 0, width: 1440, height: Math.min(h, 2400) }, type: "jpeg", quality: 70 });
  }
  fs.writeFileSync(hf, JSON.stringify(heights, null, 1)); await b.close();
})();
