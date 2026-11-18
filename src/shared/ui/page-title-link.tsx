"use client";

import Link from "next/link";
import k from "@/shared/kit/kit.module.css";
import s from "./ui.module.css";
import { internalSourceLabel } from "./words";

type Size = "xsmall" | "small" | "medium";

/**
 * A saved page's title as a link that never leaves its box: at most two
 * lines with an ellipsis, the full title in a tooltip and for screen readers.
 * - `href` given → internal link (e.g. `/pages/<id>`), client-side navigation.
 * - otherwise → the page's web address in a new tab.
 * Internal sources (`secura://…`: pasted text, files, team notes) have no web
 * address: without `href` they show their plain label ("Our team's note") as text.
 */
export function PageTitleLink({ title, url, href, size = "small" }: { title: string; url: string; href?: string; size?: Size }) {
  const internal = internalSourceLabel(url);
  const base = title.trim();
  // Internal sources: "<title> (Our team's note)", or just the label.
  const shown = internal ? (base && base !== internal ? `${base} (${internal})` : internal) : base || url;
  const textClass = size === "medium" ? undefined : k.small;

  if (!href && internal) {
    return (
      <span className={`${s.clamp} ${textClass ?? ""}`} title={shown}>
        {shown}
      </span>
    );
  }

  if (href) {
    return (
      <Link href={href} className={s.titleLink} title={shown} onClick={(e) => e.stopPropagation()}>
        <span className={`${s.clamp} ${textClass ?? ""}`}>{shown}</span>
      </Link>
    );
  }

  return (
    <a href={url} className={s.titleLink} title={shown} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
      <span className={`${s.clamp} ${textClass ?? ""}`}>{shown}</span>
      <svg className={s.ext} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M14 3h7v7M21 3l-9 9M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" />
      </svg>
      <span className={k.visuallyHidden}> (opens in a new tab)</span>
    </a>
  );
}
