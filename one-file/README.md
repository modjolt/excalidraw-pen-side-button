# How the one-file download is built

`excalidraw-pen-side-button.html` is [Excalidraw](https://github.com/excalidraw/excalidraw) v0.18.1 with the mod in [`pen-side-button-eraser`](../pen-side-button-eraser), in one HTML file. It is unofficial, and not made or endorsed by the Excalidraw team. It keeps the drawing in the browser's local storage, and has no collaboration or sharing links.

SHA-256 of the published file:

```text
4aeb8810cd688e72c9ed8910a6ba74219bd1fbbcd0b089c176261985d3678adc  excalidraw-pen-side-button.html
```

## Build it yourself

1. Check out Excalidraw at commit `a2ec2889babf7d2295469c6d90ebe77fae57df84` (v0.18.1 with its security backport) and run `yarn install`.
2. Apply `pen-side-button-eraser/patch.diff` with `git apply`.
3. Copy this folder into the checkout as `demo-app`.
4. Run `node_modules/.bin/vite build -c demo-app/vite.config.mts`. The result is `demo-out/index.html`.

A build on another machine may not be byte-identical.

The licences of everything bundled are at the end of the file, and in `THIRD-PARTY-NOTICES.txt` next to it in the release.
