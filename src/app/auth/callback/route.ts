import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/shared/supabase/server";

/** Google OAuth (PKCE) lands here; exchange the code for a session cookie. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/";

  const signInError = (message: string) =>
    NextResponse.redirect(`${origin}/sign-in?error=${encodeURIComponent(message)}`);

  // Supabase sends errors back as query params, e.g. when the domain guard
  // trigger rejects a non-company account ("Database error saving new user").
  const providerError = searchParams.get("error_description") ?? searchParams.get("error");
  if (providerError) {
    return signInError(
      providerError.toLowerCase().includes("database error")
        ? "Only company Google accounts can sign in."
        : providerError,
    );
  }

  if (!code) return signInError("Missing sign-in code.");

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return signInError(error.message);

  return NextResponse.redirect(`${origin}${next}`);
}
