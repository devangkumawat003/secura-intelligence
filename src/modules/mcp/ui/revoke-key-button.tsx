"use client";

import { ActionForm, Button } from "@/shared/kit";
import { revokeApiKeyAction } from "../server/actions";

/** Revoke (GitHub / OpenAI key lists): the key stops working on its next call. */
export function RevokeKeyButton({ id, name }: { id: string; name: string }) {
  return (
    <ActionForm action={revokeApiKeyAction}>
      {(pending) => (
        <>
          <input type="hidden" name="id" value={id} />
          <Button type="submit" variant="text" danger disabled={pending} aria-label={`Revoke ${name}`}>
            {pending ? "Revoking…" : "Revoke"}
          </Button>
        </>
      )}
    </ActionForm>
  );
}
