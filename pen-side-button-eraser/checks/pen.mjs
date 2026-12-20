// Drives the built Excalidraw app in headless Chrome with two rectangles, and presses a pen's side (barrel)
// button with DevTools pen events: a pen pointer whose button is 2, as browsers report that button.
//
//   node pen.mjs stock   by default the side button opens the context menu and erases nothing, as before  (guard)
//   node pen.mjs erase   "Pen side button erases" on (canvas menu): a pen stroke with the side button held
//                        erases the rectangle it crosses, keeps the other, and opens no menu  (proof)
//   node pen.mjs back    the same with the rectangle tool chosen: after the stroke the rectangle tool is
//                        chosen again  (proof)
//   node pen.mjs saved   the option is still on after a reload, and the side button still erases  (proof)
//
// Needs the app built into $APEX_BUILD/app (the build command does that) and Google Chrome or Chromium
// (set CHROME to its path if it is somewhere unusual).
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

const mode = process.argv[2];
if (!["stock", "erase", "back", "saved"].includes(mode)) {
  console.error("usage: node pen.mjs stock|erase|back|saved");
  process.exit(2);
}
const ROOT = path.join(process.env.APEX_BUILD || "", "app");
if (!fs.existsSync(path.join(ROOT, "index.html"))) {
  console.error(`no built app at ${ROOT} (run the build first)`);
  process.exit(2);
}

const findChrome = () => {
  const candidates = [
    process.env.CHROME,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  const found = candidates.find((c) => fs.existsSync(c));
  if (!found) {
    console.error("no Chrome/Chromium found; set CHROME");
    process.exit(2);
  }
  return found;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = (msg) => {
  console.error(`FAIL: ${msg}`);
  cleanup();
  process.exit(1);
};

// ---- a tiny static server for the build ------------------------------------------------
const TYPES = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json", ".wasm": "application/wasm",
};
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(ROOT, path.normalize(p));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const appUrl = `http://127.0.0.1:${server.address().port}/`;

// ---- headless Chrome over the DevTools protocol ----------------------------------------
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "pen-chrome-"));
const chrome = spawn(
  findChrome(),
  [
    // --no-sandbox: the check already runs inside the operating-system sandbox, and Chrome
    // cannot start its own sandbox nested inside that one
    "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-crash-reporter",
    "--disable-breakpad", "--no-first-run", "--no-default-browser-check",
    "--disable-extensions", "--disable-background-networking", "--disable-sync",
    "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1200,800",
    `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank",
  ],
  { stdio: ["ignore", "ignore", "pipe"] },
);
let chromeErr = "";
chrome.stderr.on("data", (d) => (chromeErr += d));
function cleanup() {
  done = true;
  try { chrome.kill("SIGKILL"); } catch {}
  try { server.close(); } catch {}
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
process.on("exit", cleanup);
setTimeout(() => fail("timed out"), 240_000);
chrome.on("exit", (code, sig) => {
  if (!done) fail(`Chrome stopped (${code ?? sig}): ${chromeErr.slice(-800)}`);
});
let done = false;

let port;
for (let i = 0; i < 300 && !port; i++) {
  const f = path.join(profile, "DevToolsActivePort");
  if (fs.existsSync(f)) port = fs.readFileSync(f, "utf8").split("\n")[0].trim() || undefined;
  if (!port) await sleep(100);
}
if (!port) fail(`Chrome did not start: ${chromeErr.slice(-500)}`);
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let nextId = 1;
const pending = new Map();
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
  }
};
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`no answer from Chrome to ${method}`));
    }, 20_000);
    pending.set(id, {
      resolve: (v) => { clearTimeout(timer); resolve(v); },
      reject: (e) => { clearTimeout(timer); reject(e); },
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const waitFor = async (expr, what, ms = 60_000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { if (await evaluate(expr)) return; } catch {}
    await sleep(250);
  }
  fail(`waited ${ms / 1000}s for ${what}`);
};
const mouse = async (type, x, y, button = "left") =>
  send("Input.dispatchMouseEvent", { type, x, y, button, clickCount: 1 });

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 800, deviceScaleFactor: 1, mobile: false });

const load = async () => {
  await send("Page.navigate", { url: appUrl });
  await waitFor(`!!document.querySelector("canvas.excalidraw__canvas.static") && !document.querySelector(".LoadingMessage")`, "the canvas");
  // the welcome screen draws nothing on the static canvas, but give fonts/layout a moment
  await sleep(1500);
};

// right-click an empty spot of the canvas, then click the context-menu item with this label
const contextMenu = async (label) => {
  await mouse("mouseMoved", 1100, 300);
  await mouse("mousePressed", 1100, 300, "right");
  await mouse("mouseReleased", 1100, 300, "right");
  await waitFor(`!!document.querySelector(".context-menu")`, "the context menu", 10_000);
  const box = await evaluate(`(() => {
    const items = [...document.querySelectorAll(".context-menu li")];
    const li = items.find((el) => (el.querySelector(".context-menu-item__label")?.textContent || "").trim() === ${JSON.stringify(label)});
    if (!li) return { missing: items.map((el) => el.textContent.trim()) };
    const r = li.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  })()`);
  if (box.missing) return { ok: false, items: box.missing };
  await mouse("mouseMoved", box.x, box.y);
  await mouse("mousePressed", box.x, box.y);
  await mouse("mouseReleased", box.x, box.y);
  await sleep(800);
  return { ok: true };
};


// ---- the drawing -----------------------------------------------------------------------
const base = {
  angle: 0, strokeColor: "#1e1e1e", backgroundColor: "#a5d8ff", fillStyle: "solid", strokeWidth: 2,
  strokeStyle: "solid", roughness: 1, opacity: 100, groupIds: [], frameId: null, roundness: null, seed: 1,
  version: 1, versionNonce: 1, isDeleted: false, boundElements: null, updated: 1, link: null, locked: false,
};
const shape = (id, type, x, y, width, height, more = {}) => ({ ...base, id, type, x, y, width, height, ...more });
const DRAWING = [
  shape("left", "rectangle", 300, 300, 200, 120),
  shape("right", "rectangle", 700, 300, 200, 120, { backgroundColor: "#ffc9c9" }),
];
const read = () => evaluate(`JSON.parse(localStorage.getItem("excalidraw") || "[]").filter((e) => !e.isDeleted).map((e) => e.id).sort().join(",")`);
// the tool chosen in the toolbar
const tool = () => evaluate(`(() => { const r = document.querySelector(".App-toolbar input.ToolIcon_type_radio:checked"); return r ? r.getAttribute("data-testid") : null; })()`);
const menuOpen = () => evaluate(`!!document.querySelector(".context-menu")`);
const key = async (name, code, kc) => {
  await send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: name, code, windowsVirtualKeyCode: kc });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: name, code, windowsVirtualKeyCode: kc });
  await sleep(300);
};
// a pen stroke from (x1,y) to (x2,y) with the side button held: DevTools pen events with the right button
const pen = (type, x, y, pressed) => send("Input.dispatchMouseEvent", { type, x, y, button: pressed ? "right" : "none", buttons: pressed ? 2 : 0, pointerType: "pen", clickCount: type === "mouseMoved" ? 0 : 1, force: 0.5 });
const sideButtonStroke = async (x1, x2, y) => {
  await pen("mouseMoved", x1, y, false);
  await sleep(100);
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: x1, y, button: "right", buttons: 2, pointerType: "pen", clickCount: 1, force: 0.5 });
  await sleep(150);
  for (let i = 1; i <= 20; i++) { await pen("mouseMoved", x1 + ((x2 - x1) * i) / 20, y, true); await sleep(25); }
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: x2, y, button: "right", buttons: 0, pointerType: "pen", clickCount: 1 });
  await sleep(1500);
};
// Excalidraw saves a moment after the drawing changes
const saved = async (want) => { for (let i = 0; i < 30; i++) { const now = await read(); if (now === want) return now; await sleep(300); } return read(); };

await load();
await evaluate(`localStorage.setItem("excalidraw", ${JSON.stringify(JSON.stringify(DRAWING))});
  localStorage.setItem("excalidraw-state", JSON.stringify({ scrollX: 0, scrollY: 0, zoom: { value: 1 } }))`);
await load();
if ((await read()) !== "left,right") fail("the drawing did not load: " + (await read()));

if (mode === "stock") {
  // a press of the side button, without a stroke, on an empty spot
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: 1000, y: 600, button: "right", buttons: 2, pointerType: "pen", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 1000, y: 600, button: "right", buttons: 0, pointerType: "pen", clickCount: 1 });
  await sleep(800);
  if (!(await menuOpen())) fail("by default the pen's side button should open the context menu");
  await key("Escape", "Escape", 27);
  await sideButtonStroke(250, 550, 360);
  const left = await saved("left,right");
  if (left !== "left,right") fail("by default a stroke with the side button should erase nothing: " + left);
  console.log("OK stock: by default the pen's side button opens the context menu and erases nothing");
  cleanup();
  process.exit(0);
}

const on = await contextMenu("Pen side button erases");
if (!on.ok) fail(`no "Pen side button erases" in the canvas menu: ${JSON.stringify(on.items)}`);
if (mode === "saved") {
  await load();
  if ((await read()) !== "left,right") fail("the drawing changed on reload: " + (await read()));
}
if (mode === "back") {
  await key("r", "KeyR", 82);
  if ((await tool()) !== "toolbar-rectangle") fail("the rectangle tool did not get chosen: " + (await tool()));
}
const before = await tool();
await sideButtonStroke(250, 550, 360);
const after = await saved("right");
if (after !== "right") fail("a stroke with the side button across the left rectangle should erase it and keep the right one: " + after);
if (await menuOpen()) fail("the side button opened the context menu while it erases");
const now = await tool();
if (now !== before) fail(`after the stroke the tool should be ${before} again, it is ${now}`);
console.log(`OK ${mode}: with "Pen side button erases" on${mode === "saved" ? " (after a reload)" : ""}, a side-button stroke erased the left rectangle, kept the right one, opened no menu, and ${now} is chosen again`);
cleanup();
process.exit(0);
