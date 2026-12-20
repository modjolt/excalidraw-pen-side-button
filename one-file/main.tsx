// Excalidraw v0.18.1 with the "Pen side button erases" mod, in one file. The drawing and that option are
// kept in this browser's local storage, under the same keys the Excalidraw app uses.
import React from "react";
import { createRoot } from "react-dom/client";
import { Excalidraw, restoreElements } from "@excalidraw/excalidraw";

const read = (key: string, fallback: any) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
};
const state = read("excalidraw-state", {});
const initialData = {
  elements: restoreElements(read("excalidraw", []), null),
  appState: {
    ...(state.scrollX !== undefined ? { scrollX: state.scrollX, scrollY: state.scrollY } : {}),
    ...(state.zoom ? { zoom: state.zoom } : {}),
    penSideButtonErases: !!state.penSideButtonErases,
  } as any,
};

let timer: ReturnType<typeof setTimeout> | undefined;
const save = (elements: readonly any[], appState: any) => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    localStorage.setItem("excalidraw", JSON.stringify(elements));
    localStorage.setItem("excalidraw-state", JSON.stringify({ scrollX: appState.scrollX, scrollY: appState.scrollY, zoom: appState.zoom, penSideButtonErases: appState.penSideButtonErases }));
  }, 300);
};

createRoot(document.getElementById("root")!).render(
  <Excalidraw initialData={initialData} onChange={save} />,
);
