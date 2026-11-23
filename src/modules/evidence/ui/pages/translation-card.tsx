"use client";

import { Disclosure } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { PageEnglishStatus, usePageEnglish } from "@/modules/extraction";
import { SectionCard } from "@/shared/ui/section-card";
import type { PageTranslation } from "../../server/pages/suggestions";

/**
 * The page in English (owner decision 29): saved once, else translated by Chrome when the page is opened and saved
 * for everyone. A reading aid beside the original, which stays the proof.
 */
export function TranslationCard({ itemId, translation, text, language }: { itemId: string; translation: PageTranslation | null; text: string; language: string | null }) {
  const live = usePageEnglish({ itemId, text, languageHint: language, enabled: !translation });
  const english = translation?.text ?? (live.kind === "done" ? live.text : null);
  if (!english && live.kind === "english") return null;
  return (
    <SectionCard title="In English" about="A machine translation of the saved text, to read the page. Proof is always the original words.">
      {english ? (
        <div className={k.stack} style={{ gap: "var(--s2)", minWidth: 0 }}>
          <span className={k.small}>{["Machine translation", translation?.createdOn ? `on ${translation.createdOn}` : null].filter(Boolean).join(" ")}</span>
          <p>{english.length > 600 ? `${english.slice(0, 597)}…` : english}</p>
          {english.length > 600 ? (
            <Disclosure summary="Show the whole translation">
              <div className={k.stack} style={{ gap: "var(--s3)" }}>
                {english
                  .slice(597)
                  .split(/\n{2,}/)
                  .map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
              </div>
            </Disclosure>
          ) : null}
        </div>
      ) : (
        <PageEnglishStatus state={live} />
      )}
    </SectionCard>
  );
}
