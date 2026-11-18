import { Banner, kitStyles } from "@/shared/kit";
import { BrandLogo } from "@/shared/ui/brand-logo";

export function SignInView({
  error,
  next,
  action,
}: {
  error: string | null;
  next: string;
  action: (formData: FormData) => Promise<void>;
}) {
  return (
    <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "var(--s5)" }}>
      <div style={{ width: "100%", maxWidth: 400, background: "var(--surface)", border: "1px solid var(--hairline)", borderRadius: 12, padding: "var(--s6)" }}>
        <h1 style={{ margin: 0 }}>
          <BrandLogo size="large" asLink={false} />
        </h1>
        <p style={{ margin: "var(--s2) 0 var(--s6)", color: "var(--muted)" }}>Sign in with your company Google account.</p>
        {error ? <Banner>{error}</Banner> : null}
        <form action={action}>
          <input type="hidden" name="next" value={next} />
          <button type="submit" className={kitStyles.primary} style={{ width: "100%" }}>
            Sign in with Google
          </button>
        </form>
      </div>
    </main>
  );
}
