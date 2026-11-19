// Client-safe public entry of the evidence module: pure rules.
// Server-only queries, actions and page panels live in ./server.ts (`@/modules/evidence/server`).
export { normalizeUrl, isTrackingParam, TRACKING_PARAMS, TRACKING_PARAM_PREFIX } from "./rules/url";
export { cleanText, contentHash } from "./rules/content-hash";
export { readability, READABILITY_MIN_CHARS, UNREADABLE_MARKERS, type Readability } from "./rules/readability";
export { statedPageDate, TED_PUBLICATION_DATE_LABELS, type StatedPageDate } from "./rules/page-date";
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
  DEFAULT_SOURCE_TIER_PARAMS,
  SOURCE_TIERS,
  decideSourceTier,
  documentKey,
  hostSuffixes,
  isCopyCandidate,
  sourceHost,
  sourceTierParamsSchema,
  type PublicationLink,
  type SourceTierInput,
  type SourceTierName,
  type SourceTierParams,
  type SourceTierReason,
} from "./rules/source-tier";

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

export {
  MEDIA_CANDIDATE_LIMITS,
  MEDIA_FOUND_AS,
  MEDIA_KINDS,
  canonicalVideoUrl,
  findHtmlMediaInDocument,
  findMarkdownMedia,
  imageStem,
  isSkippedImageUrl,
  isVideoPageUrl,
  mediaParamsSchema,
  youtubeId,
  youtubeThumbnail,
  type MediaCandidate,
  type MediaFoundAs,
  type MediaKind,
  type MediaParams,
} from "./rules/media";
export {
  clockTime,
  frameTimes,
  parseVtt,
  pickSubtitleFile,
  subtitleLanguages,
  uploadDateIso,
  videoInfoSchema,
  videoPageText,
  videoTooBig,
  type VideoInfo,
  type VideoLimits,
} from "./rules/video-text";
