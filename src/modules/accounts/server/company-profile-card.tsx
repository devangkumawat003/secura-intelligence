import "server-only";
import Link from "next/link";
import { Card, DetailList, Muted, Small, Stack, Tag, TextLink } from "@/shared/kit";
import { Icon } from "@/shared/shell/icons";
import { COMPANY_PROFILE_WORDS as W } from "@/shared/ui/words";
import { getCompanyProfile } from "./company-profile";

const money = (amount: number, currency: string) => {
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency, notation: amount >= 1e6 ? "compact" : "standard", maximumFractionDigits: 1 }).format(amount);
  } catch {
    return `${amount.toLocaleString("en-GB")} ${currency}`;
  }
};

/**
 * Account Overview › About this company (S-local-109, owner, 20 Nov 2026): Annual revenue, Services, the three drone
 * services, Customers and Competitors, each linked to its proof fact. SSP accounts only; renders nothing otherwise.
 */
export async function CompanyProfileCard({ accountId }: { accountId: string }) {
  const p = await getCompanyProfile(accountId);
  if (p.segment !== "ssp") return null;
  const yesOr = (claimId: string | null) =>
    claimId ? (
      <Link href={`/claims/${claimId}`}>
        <Tag tone="accounts">{W.yes}</Tag>
      </Link>
    ) : (
      <Muted>{W.notFound}</Muted>
    );
  return (
    <Card title={W.title} icon={<Icon name="accounts" size={16} />}>
      <DetailList
        rows={[
          {
            label: W.revenue,
            value: p.revenue ? (
              <Link href={`/claims/${p.revenue.claimId}`}>
                {money(p.revenue.amount, p.revenue.currency)} ({p.revenue.fiscalYear})
              </Link>
            ) : (
              <Muted>{W.revenueNone}</Muted>
            ),
            note: p.revenue ? [W.basis[p.revenue.basis ?? ""] ?? null, p.revenue.scope === "group" ? "group figure" : null].filter(Boolean).join(", ") || undefined : undefined,
          },
          { label: W.drone, value: yesOr(p.drone.drones) },
          { label: W.dockedDrone, value: yesOr(p.drone.docked_drones) },
          { label: W.autonomousDrone, value: yesOr(p.drone.autonomous_drones) },
          {
            label: W.services,
            value: p.services.length ? (
              <span style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {p.services.map((s) => (
                  <Link key={s.service} href={`/claims/${s.claimId}`}>
                    <Tag>{W.serviceLabels[s.service] ?? s.service}</Tag>
                  </Link>
                ))}
              </span>
            ) : (
              <Muted>{W.servicesNone}</Muted>
            ),
          },
          {
            label: W.customers,
            value: p.customers.length ? (
              <Stack gap={1}>
                {p.customers.slice(0, 12).map((c) => (
                  <span key={c.claimId}>
                    <Link href={`/claims/${c.claimId}`}>{c.name}</Link> <Small>{[W.sectorLabels[c.sector] ?? c.sector, c.droneService ? W.droneFor : null].filter(Boolean).join(" · ")}</Small>
                  </span>
                ))}
              </Stack>
            ) : (
              <Muted>{W.customersNone}</Muted>
            ),
          },
          {
            label: W.competitors,
            help: W.competitorsHelp,
            value: p.competitors.length ? (
              <Stack gap={1}>
                {p.competitors.slice(0, 12).map((c) => (
                  <span key={c.accountId}>
                    <Link href={`/accounts/${c.accountId}`}>{c.name}</Link>{" "}
                    <Small>
                      {W.competitorWhy[c.reason] ?? c.reason}
                      {c.reason === "dock_deployment" && c.isDji ? " · DJI" : ""} · {c.claimId ? <TextLink href={`/claims/${c.claimId}`}>{W.proof}</TextLink> : null}
                    </Small>
                  </span>
                ))}
              </Stack>
            ) : (
              <Muted>{W.competitorsNone}</Muted>
            ),
          },
        ]}
      />
    </Card>
  );
}
