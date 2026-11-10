import { Suspense } from "react";
import type { Metadata } from "next";
import { signInWithGoogle } from "@/shared/auth/actions";
import { SignInView } from "./sign-in-view";

export const metadata: Metadata = { title: "Sign in" };

async function SignIn({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : null;
  const next = typeof params.next === "string" ? params.next : "/";
  return <SignInView error={error} next={next} action={signInWithGoogle} />;
}

export default function SignInPage(props: PageProps<"/sign-in">) {
  return (
    <Suspense fallback={null}>
      <SignIn {...props} />
    </Suspense>
  );
}
