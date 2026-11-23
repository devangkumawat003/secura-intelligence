"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import css from "./ssp.module.css";

/**
 * Owner decision 31: the SSP account popup, laid out like Dock Radar 2.0's expanded record (`ui_lenses_template.html`,
 * `rv-modal`): ↑ ↓ and "N of M" top left, the status small in the header, the name with a website button and Copy
 * name, one meta line, then key fields on the left and tabs on the right. Opened by `?account=<id>`; Esc, ✕ or a click
 * outside closes it; the arrow keys step through the list.
 */
export function SspPopup({
  title,
  homeHref,
  meta,
  status,
  actions,
  closeHref,
  prevHref,
  nextHref,
  position,
  children,
}: {
  title: string;
  homeHref?: string | null;
  meta?: ReactNode;
  /** The small status control in the header. */
  status?: ReactNode;
  actions?: ReactNode;
  closeHref: string;
  prevHref?: string;
  nextHref?: string;
  position?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if (e.key === "Escape") router.push(closeHref, { scroll: false });
      else if (!typing && e.key === "ArrowUp" && prevHref) router.push(prevHref, { scroll: false });
      else if (!typing && e.key === "ArrowDown" && nextHref) router.push(nextHref, { scroll: false });
    };
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [closeHref, prevHref, nextHref, router]);

  const step = (href: string | undefined, label: string, glyph: string) =>
    href ? (
      <Link href={href} scroll={false} className={css.navBtn} aria-label={label} title={`${label} (${glyph === "↑" ? "up" : "down"} arrow key)`}>
        {glyph}
      </Link>
    ) : (
      <span className={css.navBtn} aria-disabled="true" aria-label={label}>
        {glyph}
      </span>
    );

  return (
    <>
      <Link href={closeHref} scroll={false} className={css.scrim} aria-label="Close" tabIndex={-1} />
      <div ref={ref} className={css.popup} role="dialog" aria-modal="true" aria-labelledby="ssp-popup-title" tabIndex={-1}>
        <div className={css.topbar}>
          <div className={css.rnav}>
            {step(prevHref, "Previous account", "↑")}
            {step(nextHref, "Next account", "↓")}
            {position ? <span className={css.mut}>{position}</span> : null}
          </div>
          <div className={css.topRight}>
            {status}
            {actions}
            <Link href={closeHref} scroll={false} className={css.xcl} aria-label="Close">
              ×
            </Link>
          </div>
        </div>
        <h2 id="ssp-popup-title" className={css.h2}>
          {title}
          {homeHref ? (
            <a href={homeHref} target="_blank" rel="noopener noreferrer" className={css.home} aria-label="Open the company's website" title="Website">
              ↗
            </a>
          ) : null}
          <button
            type="button"
            className={css.cpy}
            data-ok={copied ? "yes" : undefined}
            aria-label="Copy name"
            title={copied ? "Copied" : "Copy name"}
            onClick={() => {
              navigator.clipboard
                ?.writeText(title)
                .then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                })
                .catch(() => undefined);
            }}
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="9" y="8" width="11" height="13" rx="2" />
              <path d="M5 16V5a2 2 0 0 1 2-2h9" />
            </svg>
          </button>
        </h2>
        {meta ? <div className={css.metaLine}>{meta}</div> : null}
        {children}
      </div>
    </>
  );
}
