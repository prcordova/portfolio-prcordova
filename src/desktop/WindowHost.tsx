import React from "react";
import { useDesktopStore } from "./store";
import {
  AppWindowFrame,
  ExplorerWindow,
  PdfWindow,
  MarkdownWindow,
  PersonalizeWindow,
  RecycleBinWindow,
} from "./windows";

export function WindowHost() {
  const windows = useDesktopStore((s) => s.windows);

  return (
    <>
      {windows.map((w) => (
        <AppWindowFrame key={w.id} win={w}>
          {w.type === "explorer" ? (
            <ExplorerWindow windowId={w.id} />
          ) : w.type === "pdf" ? (
            <PdfWindow />
          ) : w.type === "markdown" ? (
            <MarkdownWindow windowId={w.id} />
          ) : w.type === "personalize" ? (
            <PersonalizeWindow />
          ) : (
            <RecycleBinWindow />
          )}
        </AppWindowFrame>
      ))}
    </>
  );
}
