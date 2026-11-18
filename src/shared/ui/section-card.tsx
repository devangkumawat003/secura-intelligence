import type { ReactNode } from "react";
import { Section } from "@/shared/kit";

/**
 * Record-page section (docs/design.md §6.2): a title, a short "about" line,
 * optional actions on the right. Children carry their own loading, empty
 * and error states. V7 kit: separated by a hairline, not a box.
 */
export function SectionCard({
  title,
  about,
  actions,
  children,
  icon,
}: {
  title: string;
  about?: string;
  actions?: ReactNode;
  children: ReactNode;
  /** The object's icon (`<Icon name=… />`); the card then takes that object's colour. */
  icon?: ReactNode;
}) {
  return (
    <Section title={title} action={actions} description={about} icon={icon}>
      {children}
    </Section>
  );
}
