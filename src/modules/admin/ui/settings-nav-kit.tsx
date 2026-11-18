"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";
import { SETTINGS_NAV, activeSettingsHref } from "./settings-nav-items";
import css from "./settings-layout.module.css";

/** Settings sub-navigation in the V7 kit (V7-7): every settings page, grouped. */
function SettingsNavKit() {
  const active = activeSettingsHref(usePathname());
  return (
    <nav aria-label={S.navLabel} className={css.nav}>
      {SETTINGS_NAV.map((g) => (
        <div key={g.group} className={css.group}>
          <span className={css.groupLabel}>{g.group}</span>
          <ul className={css.list}>
            {g.items.map((i) => (
              <li key={i.href} style={{ display: "contents" }}>
                <Link href={i.href} className={css.link} aria-current={i.href === active ? "page" : undefined}>
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** The Settings frame: sub-navigation + the page (legacy pages keep their own bodies). */
export function SettingsFrameKit({ children }: { children: ReactNode }) {
  return (
    <div className={css.frame}>
      <SettingsNavKit />
      <div className={css.main}>{children}</div>
    </div>
  );
}
