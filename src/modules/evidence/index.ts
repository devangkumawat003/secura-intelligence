// Client-safe public entry of the evidence module: pure rules.
// Server-only queries, actions and page panels live in ./server.ts (`@/modules/evidence/server`).
export { normalizeUrl, isTrackingParam, TRACKING_PARAMS, TRACKING_PARAM_PREFIX } from "./rules/url";
export { cleanText, contentHash } from "./rules/content-hash";
export { readability, READABILITY_MIN_CHARS, UNREADABLE_MARKERS, type Readability } from "./rules/readability";
export {
  originOf,
  rootOrigin,
  validateOriginLink,
  DERIVATIONS,
  type Derivation,
  type OriginLinkError,
  type OriginLinkInput,
  type OriginLinkResult,
} from "./rules/origin";

export {
  CAPTURE_KINDS,
  internalSourceAddress,
  isInternalSourceAddress,
  mentionContext,
  type CaptureKind,
  type NonWebCaptureKind,
} from "./rules/capture";

export {
  FILE_TYPES,
  FILE_ACCEPT,
  MAX_FILE_BYTES,
  TEXT_FILE_TYPES,
  detectFileType,
  fileExtension,
  fileTitle,
  hasReadableText,
  tidyExtractedText,
  type FileType,
} from "./rules/file-text";
