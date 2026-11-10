import { researcherChatResponse } from "@/modules/researcher/server";

/** POST /api/researcher — one turn of the Researcher chat (streamed). */
export const maxDuration = 300;

export async function POST(req: Request) {
  return researcherChatResponse(req);
}
