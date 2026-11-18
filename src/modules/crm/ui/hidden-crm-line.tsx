import Link from "next/link";
import { kitStyles as k } from "@/shared/kit";
import { CRM_SYSTEM_WORDS, type CrmSystem } from "../rules/vocab";

/**
 * "N hidden because they are in FlytForce · Show" (S-local-15). Every list
 * that hides CRM-linked agencies says so, so nothing disappears silently.
 * When the list is showing them, it offers Hide instead.
 */
export function HiddenCrmLine({
  count,
  systems,
  showing,
  showHref,
  hideHref,
  noun = "agencies",
}: {
  count: number;
  systems: readonly CrmSystem[];
  showing: boolean;
  showHref: string;
  hideHref: string;
  noun?: string;
}) {
  const names = systems.map((s) => CRM_SYSTEM_WORDS[s]).join(" or ");
  if (showing) {
    if (systems.length === 0) return null;
    return (
      <p className={k.small}>
        {`Showing ${noun} that are in ${names}. `}
        <Link href={hideHref}>Hide them</Link>
      </p>
    );
  }
  if (count === 0) return null;
  return (
    <p className={k.small}>
      {`${count.toLocaleString("en-GB")} hidden because they are in ${names}. `}
      <Link href={showHref}>Show</Link>
    </p>
  );
}
