import type { ReactNode } from "react";
import type { WindowIcon } from "./types";

export type ExplorerItemIcon = WindowIcon | "start" | "app" | "game";

export function AppIcon({
  kind,
  size = 22,
}: {
  kind: ExplorerItemIcon;
  size?: number;
}): ReactNode {
  const s = size;

  if (kind === "start") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#00a2ed" d="M2 3h9v9H2V3Zm11 0h9v9h-9V3ZM2 14h9v7H2v-7Zm11 0h9v7h-9v-7Z" />
      </svg>
    );
  }

  if (kind === "html") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="#4285f4" />
        <path fill="#fff" d="M7.5 12c0-2.2 1.8-4.5 4.5-4.5.9 0 1.7.3 2.4.7l-1 1.6a2.8 2.8 0 0 0-1.4-.4c-1.4 0-2.5 1.2-2.5 2.6s1.1 2.6 2.5 2.6c.8 0 1.5-.4 1.9-1h-1.9v-2h3.8c0 2.4-1.9 4.3-4.3 4.3-2.5 0-4.5-2-4.5-4.9Z" />
      </svg>
    );
  }

  if (kind === "txt") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#2b579a" d="M6 2h9l3 3v17H6V2Z" />
        <path fill="#fff" opacity=".85" d="M15 2v4h4" />
        <path
          fill="#fff"
          d="M8 8.5h5v1.2H8V8.5Zm0 2.8h8v1.2H8v-1.2Zm0 2.8h6v1.2H8v-1.2Z"
          opacity=".9"
        />
      </svg>
    );
  }

  if (kind === "md") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#2b579a" d="M6 2h9l3 3v17H6V2Z" />
        <path fill="#fff" opacity=".85" d="M15 2v4h4" />
        <path
          fill="#fff"
          d="M8 8.5h5v1.2H8V8.5Zm0 2.8h8v1.2H8v-1.2Zm0 2.8h6v1.2H8v-1.2Z"
          opacity=".9"
        />
      </svg>
    );
  }

  if (kind === "pdf") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#d13438" d="M6 2h9l3 3v17H6V2Z" />
        <path fill="#fff" opacity=".85" d="M15 2v4h4" />
        <path
          fill="#fff"
          d="M8.2 16.9h1.3c1.2 0 2-.6 2-1.7 0-1.1-.7-1.7-2-1.7H8.2v3.4Zm1.3-2.4h.2c.5 0 .8.2.8.7s-.3.7-.8.7h-.2v-1.4ZM12.2 13.5h1.1c1.5 0 2.5.8 2.5 2.2s-1 2.2-2.5 2.2h-1.1v-4.4Zm1.1 3.4c.8 0 1.3-.4 1.3-1.2s-.5-1.2-1.3-1.2v2.4ZM16.3 13.5h2.7v1h-1.6v.8h1.5v1h-1.5v1.6h-1.1v-4.4Z"
        />
      </svg>
    );
  }

  if (kind === "personalize") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#0078d4" d="M12 2a5 5 0 0 1 5 5c0 1.9-1.1 3.6-2.7 4.4L19 20H5l4.7-8.6A5 5 0 0 1 12 2Z" />
        <circle cx="9" cy="8" r="1.2" fill="#fff" />
        <circle cx="12" cy="6.5" r="1.2" fill="#fff" />
        <circle cx="15" cy="8" r="1.2" fill="#fff" />
      </svg>
    );
  }

  if (kind === "app") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="3" width="16" height="18" rx="2" fill="#0078d4" />
        <path fill="#fff" d="M8 7h8v2H8V7Zm0 4h8v2H8v-2Z" opacity=".9" />
      </svg>
    );
  }

  if (kind === "game") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#6b2d7a" d="M4 14a6 6 0 0 1 12 0v2H4v-2Z" />
        <rect x="3" y="8" width="14" height="6" rx="3" fill="#9147a8" />
        <circle cx="7" cy="11" r="1.2" fill="#fff" />
        <circle cx="13" cy="11" r="1.2" fill="#fff" />
        <path fill="#5c2d6b" d="M16 10h4l1 2h-6l1-2Z" />
      </svg>
    );
  }

  if (kind === "recycle") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#107c10" d="M7 4h10l1 3H6l1-3Z" />
        <path fill="#2d7d2f" d="M6 7h12l-1 15H7L6 7Z" />
        <path fill="#cfe8cf" d="M9 10h2v9H9v-9Zm4 0h2v9h-2v-9Z" />
      </svg>
    );
  }

  return (
    <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#f8d24b" d="M3 6.5A2.5 2.5 0 0 1 5.5 4H11l2 2h5.5A2.5 2.5 0 0 1 21 8.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6.5Z" />
      <path fill="#f3c437" d="M3.2 8h17.6L19.5 20H4.5L3.2 8Z" />
    </svg>
  );
}

