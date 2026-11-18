"use client";

import { Disclosure, EmptyState } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { AppLink } from "@/shared/ui/app-link";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { PROFILE_ITEM_WORDS } from "@/shared/ui/words";
import type { ProfileGroup, ProfileItem } from "../server/types";
import c from "./champions.module.css";

function ItemRow({ item }: { item: ProfileItem }) {
  return (
    <div className={c.item}>
      <div className={c.wrap}>
        <span>{item.sentence}</span>
        {item.confidence && <ConfidenceBadge confidence={item.confidence} isManual={item.isManual} size="xsmall" />}
      </div>
      <div className={c.wrap}>
        {item.date && <span className={k.small}>{item.date}</span>}
        <span className={k.small}>
          {item.proofClaimId ? (
            <AppLink href={`/claims/${item.proofClaimId}`} size="xsmall">
              {item.kind === "fact" ? "Open the fact" : "Open its proof"}
            </AppLink>
          ) : (
            "No proof fact linked yet"
          )}
        </span>
      </div>
      {item.pages.length > 0 && (
        <div className={c.stack} style={{ gap: 4 }}>
          {item.pages.map((p) => (
            <div key={p.id} className={c.wrap} style={{ alignItems: "baseline" }}>
              <div className={c.grow}>
                <PageTitleLink title={p.title} url={p.url} size="xsmall" />
              </div>
              {p.publishDate && <span className={k.small}>{`published ${p.publishDate}`}</span>}
              <span className={k.small}>
                <AppLink href={`/pages/${p.id}`} size="xsmall" color="neutral">
                  saved copy
                </AppLink>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Person page › Champion profile: what is proven about this person, grouped
 * as Role, Said in public, Past work, Team, Who knows them, Events and
 * Communities. Every item links to its proof and the pages behind it.
 */
export function ChampionProfileView({ groups }: { groups: ProfileGroup[] }) {
  return (
    <div className={c.stack} style={{ gap: "var(--s4)" }}>
      {groups.length === 0 ? (
        <EmptyState title="Nothing proven about this person yet">Highlight a quote on a saved page to add one.</EmptyState>
      ) : (
        <div className={c.stack} style={{ gap: "var(--s3)" }}>
          {groups.map((g) => (
            <div key={g.section} className={c.group}>
              <h3 className={k.h3}>{PROFILE_ITEM_WORDS[g.section]}</h3>
              {g.items.map((item) => (
                <ItemRow key={item.key} item={item} />
              ))}
            </div>
          ))}
        </div>
      )}
      <Disclosure summary="Technical details: where this profile comes from.">
        This is the per-person view of facts (claim types person_role and kundali.*), event appearances and community memberships, read live
        from the view v_champion_profile. It is never stored separately: change a fact and the profile changes with it.
      </Disclosure>
    </div>
  );
}
