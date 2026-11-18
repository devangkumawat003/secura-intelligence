import "server-only";
import { isWatching } from "../server/notifications";
import { WatchToggle } from "./watch-toggle";

/** Watch button for the account record header (S-local-36). Render inside <Suspense>. */
export async function WatchButton({ accountId }: { accountId: string }) {
  const watching = await isWatching(accountId);
  return <WatchToggle accountId={accountId} watching={watching} />;
}
