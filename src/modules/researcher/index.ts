// Client-safe entry of the researcher module (rules, vocab).
export { pageContext, type PageContext } from "./rules/page-context";
export { compact, compactJson } from "./rules/compact";
export { WRITE_TOOLS, WRITE_TOOL_TITLES, WRITE_TOOL_INPUTS, isWriteTool, type WriteToolName, type WriteToolInput, type WriteToolOutput } from "./rules/write-tools";
