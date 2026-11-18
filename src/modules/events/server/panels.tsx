import "server-only";
import { CommunitiesView } from "../ui/communities-view";
import { listCommunityReach } from "./reach";

/** /events/communities (legacy list, kept reachable after V7-6; listed in Settings › Other pages). */
export async function CommunitiesPanel() {
  return <CommunitiesView communities={await listCommunityReach()} />;
}
