"use client";

import { Disclosure } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { TranslateButton } from "@/modules/extraction";
import { SectionCard } from "@/shared/ui/section-card";
import type { PageTranslation } from "../../server/pages/suggestions";

/** The page in English (cached, asked for once): a reading aid beside the original, which stays the proof. */
export function TranslationCard({ itemId, translation }: { itemId: string; translation: PageTranslation | null }) {
  return (
    <SectionCard title="In English" about="A machine translation of the saved text, to read the page. Proof is always the original words.">
      {translation ? (
        <div className={k.stack} style={{ gap: "var(--s2)", minWidth: 0 }}>
          <span className={k.small}>{["Translated by AI", translation.createdOn ? `on ${translation.createdOn}` : null].filter(Boolean).join(" ")}</span>
          <p>{translation.text.length > 600 ? `${translation.text.slice(0, 597)}…` : translation.text}</p>
          {translation.text.length > 600 ? (
            <Disclosure summary="Show the whole translation">
              <div className={k.stack} style={{ gap: "var(--s3)" }}>
                {translation.text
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
        <div className={k.stack} style={{ gap: "var(--s3)" }}>
          <span className={k.muted}>This page is not in English. Translate it once to read it here.</span>
          <TranslateButton itemId={itemId} hasTranslation={false} />
        </div>
      )}
    </SectionCard>
  );
}
