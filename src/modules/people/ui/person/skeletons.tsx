import Link from "next/link";
import { EmptyState, Stack } from "@/shared/kit";

/** `/people/[id]` for an id that does not exist. */
export function PersonNotFound() {
  return (
    <Stack gap={4}>
      <Link href="/accounts">All accounts</Link>
      <EmptyState title="Person not found">This person does not exist, or you do not have access to them.</EmptyState>
    </Stack>
  );
}
