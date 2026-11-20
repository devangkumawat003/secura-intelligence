/**
 * A country's flag before an account's name (owner, 19 Nov 2026). The flag is the Unicode flag of the ISO 3166 code:
 * macOS and phones draw it, Windows shows the two letters. It is decorative; the country name is the text (shown, or
 * read by screen readers and on hover). To draw SVG flags everywhere, swap the glyph for the `flag-icons` set here.
 */
const flagOf = (cc: string) =>
  /^[A-Z]{2}$/.test(cc) && cc !== "ZZ" ? String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : null;

export function CountryFlag({ code, name, showName = false }: { code: string | null | undefined; name: string | null | undefined; showName?: boolean }) {
  const flag = flagOf((code ?? "").toUpperCase());
  if (!flag && !(showName && name)) return null;
  return (
    <span title={name ?? undefined} style={{ display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap", flex: "none" }}>
      {flag ? (
        <span aria-hidden="true" style={{ fontSize: "1.1em", lineHeight: 1 }}>
          {flag}
        </span>
      ) : null}
      {showName && name ? <span>{name}</span> : name ? <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>{name}</span> : null}
    </span>
  );
}
