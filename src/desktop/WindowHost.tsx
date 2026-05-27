import React from "react";
import { useDesktopStore } from "./store";
import {
  AppWindowFrame,
  ExplorerWindow,
  PdfWindow,
  MarkdownWindow,
  PersonalizeWindow,
  RecycleBinWindow,
  TextFileWindow,
  HtmlBrowserWindow,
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
          ) : w.type === "folder" ? (
            <ExplorerWindow windowId={w.id} />
          ) : w.type === "textFile" ? (
            <TextFileWindow windowId={w.id} />
          ) : w.type === "htmlPreview" ? (
            <HtmlBrowserWindow windowId={w.id} />
          ) : (
            <RecycleBinWindow />
          )}
        </AppWindowFrame>
      ))}
    </>
  );
}
