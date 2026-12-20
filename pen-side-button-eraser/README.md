<!-- modjolt:generated start -->

# excalidraw/excalidraw: Pen side button erases: an option in the canvas menu; while a pen's side…

**Author not named**

A community mod. Not reviewed by ModJolt. Not endorsed by excalidraw.

Pen side button erases: an option in the canvas menu; while a pen's side (barrel) button is held the pen erases, and the tool comes back on release (excalidraw#5166)

![Excalidraw with a small diagram, Client, old cache and Database. A pen stroke with its side button held crosses the old cache box: the eraser turns on during the stroke and the box is erased, then the](evidence/pen-side-button-eraser.gif)

_Excalidraw with a small diagram, Client, old cache and Database. A pen stroke with its side button held crosses the old cache box: the eraser turns on during the stroke and the box is erased, then the (mod content `e5c3ec265d1f`, 2026-12-19)._

## Use

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** There is no link to paste. The request appears when the mod is published. Until then this copy is the mod.

To run it yourself: approve it in your own terminal, then `modjolt use`.

Nothing from the mod runs until you approve it in your own terminal. ModJolt is tested with Node.js 20, 22 and 24.

## Share

Nothing is sent until you approve a publish plan in your own terminal. The repository would be under your GitHub account. The description would not call it an official ModJolt mod.

## Where it runs, and what was checked

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. The checks ran the app on the host. | Code: commit `a2ec2889babf` (from tag `v0.18.1`), mod content `e5c3ec265d1f`. Environment: macOS 27.3 (Apple silicon), on the host. Checks: stock passed, erase passed, back passed, saved passed. Date: 2026-12-19. ModJolt 0.4.0-rc.6. |
| Linux | Not recorded. | Not recorded. |

ModJolt has not reviewed this mod. The author's own verification is not assumed: ModJolt runs every check again on your machine when you import it. The checks ran with Node 24.22.3.

## What it does and does not do

It changes these files of excalidraw/excalidraw at commit `a2ec2889babf` (from tag `v0.18.1`):

- `packages/excalidraw/actions/actionTogglePenSideButtonEraser.tsx`
- `packages/excalidraw/actions/index.ts`
- `packages/excalidraw/actions/types.ts`
- `packages/excalidraw/appState.ts`
- `packages/excalidraw/components/App.tsx`
- `packages/excalidraw/locales/en.json`
- `packages/excalidraw/types.ts`

| Check | What it shows | Command |
|---|---|---|
| `stock` | guard: passed with and without the mod | `node "$APEX_CHECKS/pen.mjs" stock` |
| `erase` | proof: failed without the mod, passed with it | `node "$APEX_CHECKS/pen.mjs" erase` |
| `back` | proof: failed without the mod, passed with it | `node "$APEX_CHECKS/pen.mjs" back` |
| `saved` | proof: failed without the mod, passed with it | `node "$APEX_CHECKS/pen.mjs" saved` |

It does not touch your existing copies of excalidraw or their data: your agent fetches a fresh copy. Undo restores code, not data the app stored while the mod ran. A check proves the behaviour it tests, not that the code is safe.

**Safety.** Someone else's code. Its checks, dependency install and build then run in the operating system's sandbox and with no network (the dependency download alone reaches package registries, and runs no scripts; the dependencies' install scripts, the app's own lifecycle scripts such as `prepare`, and builds then run sandboxed without network). The app then runs with your own rights.

## Licence

- Upstream: [excalidraw/excalidraw](https://github.com/excalidraw/excalidraw), MIT; its licence file: [UPSTREAM-LICENSE](UPSTREAM-LICENSE) (`LICENSE`). The change follows the upstream licence.
- This repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)), unless their creator says otherwise.
- Independent of the excalidraw/excalidraw project. Licence notices stay if the credit below is removed.

<!-- modjolt:generated end -->

Made with [ModJolt](https://github.com/modjolt/modjolt). This line may be removed. The licence notice stays.
