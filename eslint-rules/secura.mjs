/**
 * Local ESLint rules (remediation plan Phase 6, 19 Nov 2026): guardrails for the five bug patterns of the audit, so
 * the same bugs do not come back. Each rule is syntax-only (no type information), so it runs in the normal lint.
 *
 *   secura/no-limit-over-max-rows   P1  `.limit(n)` with n > 1000: PostgREST stops at max_rows (1000) without a word
 *   secura/in-list-chunked          P1  `.in(column, ids)` with a list built at run time: long lists overflow the URL
 *                                       (and the 1000-row cap); use `selectIn` (src/shared/paging.ts) or chunk it
 *   secura/select-all-ordered       P1  `selectAll` / `selectIn` pages must be ordered, last by a unique key (`id`,
 *                                       `*_id`, `*_key`), or rows are skipped or repeated between pages
 *   secura/db-error-checked         P2  every awaited Supabase call (`.from(…)…`, `.rpc(…)`) reads `error` (or uses
 *                                       `.throwOnError()` / passes the result to a helper)
 *   secura/no-swallowed-db-error    P2  `.catch(() => null)` (or [], {}, undefined) on a database read, and Zod
 *                                       `.catch(value)` in a schema for database rows (snake_case keys)
 *   secura/job-begin-via-with-job   P4  `job_begin` / `job_finish` only through `withJob` (src/shared/jobs.ts)
 *
 * Existing violations are frozen in `eslint-suppressions.json` (ESLint bulk suppressions); new code must pass.
 * `npm run lint:prune` drops suppressions once a site is fixed.
 */

const MAX_ROWS = 1000;

/** The innermost object of a call / member chain (`db` in `db.from("x").select().eq()`). */
function chainRoot(node) {
  let n = node;
  for (;;) {
    if (n.type === "CallExpression") n = n.callee;
    else if (n.type === "MemberExpression") n = n.object;
    else if (n.type === "TSNonNullExpression" || n.type === "ChainExpression" || n.type === "TSAsExpression") n = n.expression;
    else return n;
  }
}

/** Every call in a chain, outermost first. */
function chainCalls(node) {
  const out = [];
  let n = node;
  for (;;) {
    if (n.type === "ChainExpression" || n.type === "TSNonNullExpression" || n.type === "TSAsExpression") n = n.expression;
    else if (n.type === "CallExpression") {
      out.push(n);
      n = n.callee;
    } else if (n.type === "MemberExpression") n = n.object;
    else return out;
  }
}

const propName = (callee) => (callee && callee.type === "MemberExpression" && !callee.computed && callee.property.type === "Identifier" ? callee.property.name : null);
const isStringArg = (a) => !!a && ((a.type === "Literal" && typeof a.value === "string") || a.type === "TemplateLiteral" || a.type === "Identifier" || a.type === "MemberExpression");
const NOT_DB_ROOTS = new Set(["Array", "Buffer", "Object", "Uint8Array", "Int8Array", "Float32Array", "Float64Array", "Set", "Map", "String", "Promise"]);

/** A Supabase query or RPC chain: `.from("t")…` or `.rpc("f")…` on something that is not Array / Buffer / … */
function isDbChain(node) {
  if (!node) return false;
  const root = chainRoot(node);
  if (root.type === "Identifier" && NOT_DB_ROOTS.has(root.name)) return false;
  return chainCalls(node).some((c) => {
    const p = propName(c.callee);
    if (p === "rpc") return isStringArg(c.arguments[0]);
    if (p === "from") return c.arguments.length === 1 && ((c.arguments[0].type === "Literal" && typeof c.arguments[0].value === "string") || c.arguments[0].type === "TemplateLiteral");
    return false;
  });
}
const throwsOnError = (node) => chainCalls(node).some((c) => propName(c.callee) === "throwOnError");

const unwrap = (n) => (n && (n.type === "TSAsExpression" || n.type === "TSNonNullExpression" || n.type === "TSSatisfiesExpression" || n.type === "ChainExpression") ? unwrap(n.expression) : n);

// ---------------------------------------------------------------------------------------------------------------------

const noLimitOverMaxRows = {
  meta: { type: "problem", docs: { description: "PostgREST returns at most 1000 rows per request" }, schema: [], messages: { over: ".limit({{n}}) asks for more than {{max}} rows: PostgREST stops at {{max}} without a word. Page with selectAll (src/shared/paging.ts) or count with { count: 'exact', head: true }." } },
  create(context) {
    return {
      CallExpression(node) {
        if (propName(node.callee) !== "limit") return;
        const a = node.arguments[0];
        if (a && a.type === "Literal" && typeof a.value === "number" && a.value > MAX_ROWS) context.report({ node: a, messageId: "over", data: { n: String(a.value), max: String(MAX_ROWS) } });
      },
    };
  },
};

const CHUNK_HELPERS = new Set(["selectIn", "inChunks"]);
const CHUNK_NAME = /chunk|batch|slice|part/i;
const CONST_NAME = /^[A-Z][A-Z0-9_]*$/;

function inChunkHelper(node) {
  for (let p = node.parent; p; p = p.parent) {
    if (p.type === "CallExpression") {
      const c = p.callee;
      const name = c.type === "Identifier" ? c.name : propName(c);
      if (name && CHUNK_HELPERS.has(name)) return true;
    }
  }
  return false;
}

function boundedList(a) {
  a = unwrap(a);
  if (!a) return true;
  if (a.type === "ArrayExpression") return a.elements.every((e) => e && e.type !== "SpreadElement");
  if (a.type === "Identifier") return CONST_NAME.test(a.name) || CHUNK_NAME.test(a.name);
  if (a.type === "MemberExpression" && !a.computed && a.property.type === "Identifier") return CONST_NAME.test(a.property.name);
  if (a.type === "CallExpression" && propName(a.callee) === "slice") return true;
  return false;
}

const inListChunked = {
  meta: { type: "problem", docs: { description: "id lists in .in() must be chunked" }, schema: [], messages: { unchunked: ".in() with a list built at run time: a long list overflows the request URL and the 1000-row cap. Use selectIn (src/shared/paging.ts), or pass an explicit chunk (ids.slice(i, i + 150))." } },
  create(context) {
    return {
      CallExpression(node) {
        if (propName(node.callee) !== "in" || node.arguments.length < 2) return;
        if (!isDbChain(node.callee.object)) return;
        if (boundedList(node.arguments[1]) || inChunkHelper(node)) return;
        context.report({ node: node.arguments[1], messageId: "unchunked" });
      },
    };
  },
};

const UNIQUE_LAST = /(^|_)(id|key)$/;

function orderColumns(fn) {
  const cols = [];
  const visit = (n) => {
    if (!n || typeof n.type !== "string") return;
    if (n.type === "CallExpression" && propName(n.callee) === "order") {
      const a = n.arguments[0];
      cols.push({ node: n, col: a && a.type === "Literal" && typeof a.value === "string" ? a.value : null, at: n.callee.property.range[0] });
    }
    for (const k of Object.keys(n)) {
      if (k === "parent") continue;
      const v = n[k];
      if (Array.isArray(v)) v.forEach(visit);
      else if (v && typeof v.type === "string") visit(v);
    }
  };
  visit(fn.body);
  return cols.sort((x, y) => x.at - y.at);
}

const selectAllOrdered = {
  meta: { type: "problem", docs: { description: "paged reads order by a unique key last" }, schema: [], messages: { none: "{{fn}} pages with .range(): order the query (.order(...)), last by a unique key, or rows are skipped or repeated between pages.", notUnique: "{{fn}}: the last .order() is on '{{col}}', which is not a unique key; add a tie-breaker such as .order(\"id\")." } },
  create(context) {
    return {
      CallExpression(node) {
        const name = node.callee.type === "Identifier" ? node.callee.name : null;
        if (name !== "selectAll" && name !== "selectIn") return;
        const fn = node.arguments[name === "selectAll" ? 0 : 1];
        if (!fn || (fn.type !== "ArrowFunctionExpression" && fn.type !== "FunctionExpression")) return;
        const cols = orderColumns(fn);
        if (!cols.length) return context.report({ node: fn, messageId: "none", data: { fn: name } });
        const last = cols[cols.length - 1];
        if (last.col && !UNIQUE_LAST.test(last.col)) context.report({ node: last.node, messageId: "notUnique", data: { fn: name, col: last.col } });
      },
    };
  },
};

// ---- P2 --------------------------------------------------------------------------------------------------------------

function patternReadsError(pattern) {
  return pattern.properties.some((p) => p.type === "RestElement" || (p.type === "Property" && !p.computed && p.key.type === "Identifier" && p.key.name === "error"));
}

/** True when a variable holding a query result is checked: `.error` read, passed on, returned, or destructured with error. */
function variableChecked(context, declarator) {
  const vars = context.sourceCode.getDeclaredVariables(declarator);
  for (const v of vars) {
    for (const ref of v.references) {
      if (ref.init) continue;
      const id = ref.identifier;
      const p = id.parent;
      if (!p) continue;
      if (p.type === "MemberExpression" && p.object === id) {
        const prop = !p.computed && p.property.type === "Identifier" ? p.property.name : null;
        if (prop === "error" || prop === "throwOnError") return true;
        continue;
      }
      if (p.type === "CallExpression" || p.type === "NewExpression") return true;
      if (p.type === "ReturnStatement" || p.type === "ArrowFunctionExpression" || p.type === "ArrayExpression" || p.type === "Property" || p.type === "SpreadElement" || p.type === "YieldExpression" || p.type === "ConditionalExpression" || p.type === "LogicalExpression" || p.type === "AssignmentExpression") return true;
      if (p.type === "VariableDeclarator" && p.init === id) {
        if (p.id.type === "ObjectPattern" ? patternReadsError(p.id) : true) return true;
      }
    }
  }
  return false;
}

const dbErrorChecked = {
  meta: {
    type: "problem",
    docs: { description: "every awaited Supabase call reads its error" },
    schema: [],
    messages: {
      noError: "This Supabase call's error is never read: a failed query looks like 'no rows'. Destructure `error` and handle it, or add .throwOnError().",
      dropped: "This Supabase call's result (and its error) is dropped. Read `error`, or add .throwOnError().",
      member: "Reading .{{prop}} straight off an awaited Supabase call ignores its error. Destructure `error` and handle it, or add .throwOnError().",
    },
  },
  create(context) {
    const checkTarget = (target, call, node) => {
      if (!target) return;
      if (target.type === "ObjectPattern") {
        if (!patternReadsError(target)) context.report({ node, messageId: "noError" });
      } else if (target.type === "Identifier") {
        const decl = target.parent;
        if (decl && decl.type === "VariableDeclarator" && !variableChecked(context, decl)) context.report({ node, messageId: "noError" });
      }
    };
    return {
      AwaitExpression(node) {
        const arg = unwrap(node.argument);
        // const [a, b] = await Promise.all([db.from…, db.rpc…])
        if (arg && arg.type === "CallExpression" && arg.callee.type === "MemberExpression" && chainRoot(arg.callee).type === "Identifier" && chainRoot(arg.callee).name === "Promise" && propName(arg.callee) === "all") {
          const list = unwrap(arg.arguments[0]);
          const decl = node.parent;
          if (list && list.type === "ArrayExpression" && decl && decl.type === "VariableDeclarator" && decl.id.type === "ArrayPattern") {
            list.elements.forEach((el, i) => {
              if (!el || el.type === "SpreadElement" || !isDbChain(unwrap(el)) || throwsOnError(unwrap(el))) return;
              const target = decl.id.elements[i];
              if (!target) return context.report({ node: el, messageId: "dropped" });
              if (target.type === "ObjectPattern") {
                if (!patternReadsError(target)) context.report({ node: el, messageId: "noError" });
              } else if (target.type === "Identifier") {
                const vars = context.sourceCode.getDeclaredVariables(decl).filter((v) => v.name === target.name);
                const checked = vars.some((v) => v.references.some((ref) => {
                  if (ref.init) return false;
                  const p = ref.identifier.parent;
                  if (p.type === "MemberExpression" && p.object === ref.identifier) return !p.computed && p.property.type === "Identifier" && p.property.name === "error";
                  return p.type === "CallExpression" || p.type === "ReturnStatement" || p.type === "ArrayExpression" || p.type === "Property" || p.type === "LogicalExpression" || p.type === "ConditionalExpression";
                }));
                if (!checked) context.report({ node: el, messageId: "noError" });
              }
            });
          }
          return;
        }
        if (!isDbChain(arg) || throwsOnError(arg)) return;
        let p = node.parent;
        while (p && (p.type === "TSAsExpression" || p.type === "TSNonNullExpression" || p.type === "ParenthesizedExpression")) p = p.parent;
        if (!p) return;
        if (p.type === "ExpressionStatement") return context.report({ node, messageId: "dropped" });
        if (p.type === "VariableDeclarator" && p.init) return checkTarget(p.id, arg, node);
        if (p.type === "AssignmentExpression" && p.left.type === "ObjectPattern") return checkTarget(p.left, arg, node);
        if (p.type === "MemberExpression" && p.object !== undefined) {
          const prop = !p.computed && p.property.type === "Identifier" ? p.property.name : "?";
          if (prop !== "error") context.report({ node, messageId: "member", data: { prop } });
        }
      },
    };
  },
};

const EMPTY_CATCH_RESULTS = (body) =>
  (body.type === "Literal" && (body.value === null || body.value === false || body.value === 0)) ||
  (body.type === "Identifier" && body.name === "undefined") ||
  (body.type === "ArrayExpression" && body.elements.length === 0) ||
  (body.type === "ObjectExpression" && body.properties.length === 0);

const READ_NAME = /^(get|load|list|fetch|count|select|prefill|find)[A-Z_]|^readSnapshot$/;

function isDbRead(expr) {
  expr = unwrap(expr);
  if (!expr) return false;
  if (isDbChain(expr)) return true;
  if (expr.type === "CallExpression") {
    const c = expr.callee;
    const name = c.type === "Identifier" ? c.name : propName(c);
    return !!name && READ_NAME.test(name);
  }
  return false;
}

const SNAKE_KEY = /^[a-z][a-z0-9]*(_[a-z0-9]+)+$/;

function inRowSchema(node) {
  for (let p = node.parent; p; p = p.parent) {
    if (p.type === "ObjectExpression") {
      const call = p.parent;
      if (call && call.type === "CallExpression" && ["object", "strictObject", "looseObject"].includes(propName(call.callee) ?? "")) {
        return p.properties.some((q) => q.type === "Property" && !q.computed && ((q.key.type === "Identifier" && SNAKE_KEY.test(q.key.name)) || (q.key.type === "Literal" && SNAKE_KEY.test(String(q.key.value)))));
      }
    }
  }
  return false;
}

const noSwallowedDbError = {
  meta: {
    type: "problem",
    docs: { description: "database errors are never turned into empty values" },
    schema: [],
    messages: {
      swallow: "`.catch(() => {{v}})` on a database read turns a failure into 'nothing found'. Let it throw (the page's error boundary or readOrTimeout shows it), or log and rethrow.",
      zod: "Zod `.catch(...)` in a schema for database rows hides a changed or broken column as a default. Parse strictly and fail loudly (or keep `.catch` only for URL / form input).",
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        if (propName(node.callee) !== "catch" || node.arguments.length !== 1) return;
        const a = node.arguments[0];
        const target = node.callee.object;
        if ((a.type === "ArrowFunctionExpression" || a.type === "FunctionExpression") && a.body.type !== "BlockStatement") {
          if (EMPTY_CATCH_RESULTS(a.body) && isDbRead(target)) {
            const v = a.body.type === "Literal" ? String(a.body.raw) : a.body.type === "Identifier" ? "undefined" : a.body.type === "ArrayExpression" ? "[]" : "{}";
            context.report({ node, messageId: "swallow", data: { v } });
          }
          return;
        }
        if (a.type === "ArrowFunctionExpression" || a.type === "FunctionExpression" || a.type === "Identifier") return;
        // `.catch(<value>)`: Zod's fallback. Only flagged inside a row-shaped z.object (snake_case keys).
        const chain = chainCalls(target);
        const zodish = chain.length > 0 && chainRoot(target).type === "Identifier" && chainRoot(target).name === "z";
        if (zodish && inRowSchema(node)) context.report({ node, messageId: "zod" });
      },
    };
  },
};

// ---- P4 --------------------------------------------------------------------------------------------------------------

const JOB_RPCS = new Set(["job_begin", "job_finish"]);

const jobBeginViaWithJob = {
  meta: { type: "problem", docs: { description: "job runs start and finish only through withJob" }, schema: [], messages: { direct: "Call {{fn}} only through withJob / runAsJob / beginJob (src/shared/jobs.ts): they check the outcome, beat the heartbeat and close the run, also when the worker stops." } },
  create(context) {
    return {
      CallExpression(node) {
        if (propName(node.callee) !== "rpc") return;
        const a = node.arguments[0];
        if (a && a.type === "Literal" && JOB_RPCS.has(a.value)) context.report({ node, messageId: "direct", data: { fn: String(a.value) } });
      },
    };
  },
};

const plugin = {
  meta: { name: "secura" },
  rules: {
    "no-limit-over-max-rows": noLimitOverMaxRows,
    "in-list-chunked": inListChunked,
    "select-all-ordered": selectAllOrdered,
    "db-error-checked": dbErrorChecked,
    "no-swallowed-db-error": noSwallowedDbError,
    "job-begin-via-with-job": jobBeginViaWithJob,
  },
};

export default plugin;
