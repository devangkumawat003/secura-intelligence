"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Small } from "@/shared/kit";
import s from "./outreach.module.css";

export type AudienceOption = { value: string; label: string; note: string };

/** Audience radios (V7_CampaignStep1): picking one reloads the contact list for it. */
export function AudienceRadios({ options, selected }: { options: AudienceOption[]; selected: string | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  return (
    <div role="radiogroup" aria-label="Audience" style={{ display: "grid", gap: "var(--s2)" }}>
      {options.map((o) => (
        <label key={o.value} className={s.radioCard}>
          <input
            type="radio"
            name="audience"
            value={o.value}
            defaultChecked={o.value === selected}
            required
            onChange={() => {
              const next = new URLSearchParams(params.toString());
              const [kind, id] = o.value.split(":");
              next.delete("view");
              next.delete("account");
              next.delete("cpage");
              next.delete("error");
              if (kind && id) next.set(kind, id);
              router.replace(`${pathname}?${next.toString()}`, { scroll: false });
            }}
          />
          <span style={{ display: "grid", gap: 2 }}>
            <b>{o.label}</b>
            <Small>{o.note}</Small>
          </span>
        </label>
      ))}
    </div>
  );
}
