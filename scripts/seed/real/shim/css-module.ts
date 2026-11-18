// Seed-only stand-in for CSS Module imports (the V7 kit, owner decision 18): scripts never render
// the page, so every class name maps to itself.
const styles: Record<string, string> = new Proxy({}, { get: (_t, key) => (typeof key === "string" ? key : "") });
export default styles;
