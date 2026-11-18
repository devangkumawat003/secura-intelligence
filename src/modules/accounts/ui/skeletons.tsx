import Link from "next/link";
import { EmptyState, Stack } from "@/shared/kit";

/** `/accounts/[id]` for an id that does not exist. */
export function AccountNotFound() {
  return (
    <Stack gap={4}>
      <Link href="/accounts">All accounts</Link>
      <EmptyState title="Account not found">This account does not exist, or you do not have access to it.</EmptyState>
    </Stack>
  );
}
