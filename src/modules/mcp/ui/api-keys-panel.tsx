import "server-only";
import { headers } from "next/headers";
import { DataTable, Disclosure, EmptyState, PlainList, Section, Stack, Tag, formatDay } from "@/shared/kit";
import { KEY_STATUS_LABELS } from "../rules/key";
import { MCP_TOOLS } from "../rules/tools";
import { listApiKeys, type ApiKeyRow } from "../server/queries";
import { ConnectPanel } from "./connect-panel";
import { CreateKeyForm } from "./create-key-form";
import { RevokeKeyButton } from "./revoke-key-button";
import styles from "./api-keys.module.css";

/**
 * Settings › API keys (S-local-111, owner 23 Nov 2026). Order by task: Create API key (the one primary button), the
 * key list, then Connect (server address + Prompt / Claude Code / Cursor / Claude Desktop tabs), then the tool list.
 * Render inside <Suspense>.
 */
async function serverUrl(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}/api/mcp`;
}

const when = (iso: string | null, none: string) => (iso ? formatDay(iso) : none);

export async function ApiKeysPanel() {
  const [{ rows, isAdmin }, url] = await Promise.all([listApiKeys(), serverUrl()]);
  return (
    <Stack gap={4}>
      <Section
        title="Create API key"
        description="Only active flytbase.com members can create keys. Each call runs as the key's owner, and a key stops working once its owner can no longer sign in."
      >
        <CreateKeyForm serverUrl={url} />
      </Section>

      <DataTable<ApiKeyRow>
        title="API keys"
        caption="API keys"
        rowKey={(r) => r.id}
        rows={rows}
        empty={<EmptyState title="No API keys yet.">Create one above to connect your agent.</EmptyState>}
        columns={[
          { key: "name", header: "Name", frozen: true, cell: (r) => <b>{r.name}</b> },
          { key: "key", header: "Key", cell: (r) => <span className={styles.inline}>{r.keyPrefix}…</span> },
          ...(isAdmin ? [{ key: "owner", header: "Owner", cell: (r: ApiKeyRow) => r.ownerLabel }] : []),
          { key: "created", header: "Created", cell: (r) => formatDay(r.createdAt) },
          { key: "lastUsed", header: "Last used", cell: (r) => when(r.lastUsedAt, "Never used") },
          { key: "expires", header: "Expires", cell: (r) => when(r.expiresAt, "Never") },
          { key: "status", header: "Status", cell: (r) => <Tag>{KEY_STATUS_LABELS[r.status]}</Tag> },
          { key: "calls", header: "Calls (30 days)", align: "right", cell: (r) => r.callsLast30Days.toLocaleString("en-GB") },
          { key: "actions", header: "Actions", cell: (r) => (r.status === "active" && (r.isMine || isAdmin) ? <RevokeKeyButton id={r.id} name={r.name} /> : null) },
        ]}
        howToRead={[
          { term: "Key", text: "The first characters of the key. The full key was shown once, when it was created." },
          { term: "Last used", text: "The last day an agent called the MCP server with this key." },
          { term: "Expires", text: "When the key stops working. Never: the key has no expiration and works until it is revoked or its owner can no longer sign in." },
          { term: "Status", text: "Active, Expired or Revoked. Only active keys work." },
          { term: "Calls (30 days)", text: "Tool calls made with this key in the last 30 days." },
        ]}
      />

      <Section
        title="Connect"
        description="Your agent can read every account, fact, contact, signal, tender and event you can see here. It can't change anything, and customer and CRM data is never included. Replace <YOUR_API_KEY> with your key; a new key is filled in for you."
      >
        <ConnectPanel serverUrl={url} />
      </Section>

      <Disclosure summary={`Tools your agent gets (${MCP_TOOLS.length}, read only)`}>
        <PlainList>
          {MCP_TOOLS.map((t) => (
            <li key={t} className={styles.inline}>
              {t}
            </li>
          ))}
        </PlainList>
      </Disclosure>
    </Stack>
  );
}
