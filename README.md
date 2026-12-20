# Excalidraw, with a pen side button that erases

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by the Excalidraw project.

![Excalidraw with a small diagram, Client, old cache and Database. A pen stroke with its side button held crosses the old cache box: the eraser turns on during the stroke and the box is erased, then the rectangle tool that was in use is chosen again](images/pen-side-button-eraser.gif)

In [Excalidraw](https://github.com/excalidraw/excalidraw) **v0.18.1** a pen's eraser end erases, but a pen that has only a side button, such as the S Pen, cannot erase without going to the toolbar. With this mod, hold the side button and the pen erases; let go and you are back on the tool you were using.

[68 people asked for this](https://github.com/excalidraw/excalidraw/issues/5166), in a request open since May 2022 (counted on 2026-12-20).

**Try it without installing anything:** [download excalidraw-pen-side-button.html](https://github.com/modjolt/excalidraw-pen-side-button/releases/download/one-file-1/excalidraw-pen-side-button.html) (8 MB) and open it in a browser. It works offline and keeps your drawing in that browser.

**Asked for in** [excalidraw #5166](https://github.com/excalidraw/excalidraw/issues/5166).

## Install

**Not yet checked on a Mac.** install from the public link and approval by a person in their own terminal. Not tried on Linux yet.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** On Linux, paste. It has not been checked there yet. On a Mac it has not been checked yet.

```text
Give me excalidraw/excalidraw with this exact mod: https://github.com/modjolt/excalidraw-pen-side-button/tree/f99273af11130f2e8dc033f2a624f8086c0edc3c/pen-side-button-eraser and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the Excalidraw version the mod names. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `f99273af11130f2e8dc033f2a624f8086c0edc3c`.

## What it does and does not do

Right-click the canvas and turn on **Pen side button erases**. It is off by default, because Excalidraw opens the context menu with that button, and it stays on after a reload.

- While the side button is held, a pen stroke erases what it crosses, like the eraser tool.
- When the pen lifts, the tool you were using is chosen again.
- With the option on, the side button no longer opens the context menu; a mouse's right button still does.
- The pen's eraser end works as before.

**Limits.** Browsers report a pen's side button as its second button (the W3C "barrel" button). The checks send exactly that with Chrome's DevTools pen events; it was not tried with a physical pen, so if your pen or browser reports its button differently, please say so in the request. The one-file download is an unofficial copy of Excalidraw, without collaboration or sharing links.

**Tests.** The checks build Excalidraw and drive it in headless Chrome with two rectangles and pen events. By default the side button opens the context menu and erases nothing (a guard). With the option on, a stroke with the side button held erases the rectangle it crosses, keeps the other, opens no menu and gives back the selection tool; started on the rectangle tool, it gives back the rectangle tool; and after a reload the option is still on and still erases. The same four checks pass on the one-file download, which also opens and keeps a drawing from a file on disk. Excalidraw's type check, ESLint and Prettier pass.

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Not yet checked: install from the public link and approval by a person in their own terminal. | Not recorded. |
| Linux | The app can run on Linux. | Not recorded. |

Checked with Node.js 22. Yarn via Corepack. Builds the app before its checks.

## Licence

Independent mod, not endorsed by the Excalidraw project; the code change follows Excalidraw's MIT licence ([UPSTREAM-LICENSE](pen-side-button-eraser/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->
