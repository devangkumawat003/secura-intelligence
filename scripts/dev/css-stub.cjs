// Dev scripts only (`--require ./scripts/dev/css-stub.cjs`): CSS modules imported by UI code load as an
// empty class map, because tsx cannot parse CSS.
const classes = new Proxy({}, { get: (_t, k) => String(k) });
require.extensions[".css"] = (m) => {
  m.exports = { __esModule: true, default: classes };
};
