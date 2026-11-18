import { LinkButton, Small, kitStyles as k } from "@/shared/kit";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

function ImportRow({ title, format, hint, action, href }: { title: string; format: string; hint: string; action: string; href: string }) {
  return (
    <li>
      <div className={k.row} style={{ justifyContent: "space-between", gap: "var(--s4)" }}>
        <div className={k.stack} style={{ gap: 2, minWidth: 0 }}>
          <div className={k.row} style={{ gap: "var(--s2)" }}>
            <b>{title}</b>
            <Small>{format}</Small>
          </div>
          <Small>{hint}</Small>
        </div>
        <LinkButton href={href}>{action}</LinkButton>
      </div>
    </li>
  );
}

/** Settings › Imports: one row per import type with its button. */
export function ImportsSettingsList() {
  return (
    <ul className={k.plainList}>
      <ImportRow {...S.importAccounts} href="/imports/universe" />
      <ImportRow {...S.importResearch} href="/imports/research" />
    </ul>
  );
}
