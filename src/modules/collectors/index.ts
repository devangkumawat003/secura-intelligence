// Public entry of the collectors module. Other modules and routes import only this.
export {
  COOLDOWN_BASE_HOURS,
  COOLDOWN_MAX_HOURS,
  INITIAL_BACKOFF_STATE,
  REALERT_DAYS,
  RESTRICTION_MARKERS,
  cooldownHours,
  isRestriction,
  nextBackoffState,
  type BackoffAlert,
  type BackoffResult,
  type BackoffRun,
  type BackoffState,
} from "./rules/backoff";
export * from "./rules/vocab";
export { NATIVE_KEYWORDS, VENDOR_WORDS, COUNTRY_LANGUAGE, keywordsFor, languageFor, type LanguageKeywords } from "./rules/keywords";
export { accountWatchQueries, topicQueries, pickNames, type FeedQuery, type WatchInput } from "./rules/queries";
export { wordSort, type WordSortResult } from "./rules/word-sort";
export { isSuddenDrop, yieldFlag, median, SUDDEN_DROP_RATIO, YIELD_THRESHOLD, YIELD_RUNS } from "./rules/health";
export { googleNewsRssUrl, isGoogleNewsLink, parseFeedItems, type RssItem } from "./rules/google-news";
export { tedSearchBody, tedNoticeToPage, tedLifecycle, tedDeadline, sinceDate, TED_COUNTRY, TED_WORDS, type NoticePage } from "./rules/ted";
export { FIND_A_TENDER_CONFIG, ocdsConfigSchema, ocdsLifecycle, ocdsRelevant, ocdsReleaseToPage, type OcdsConfig, type OcdsPage } from "./rules/ocds";
// Placed on To do cards by the evidence module: a collected page's origin line and the person's Watch / Dismiss.
export { CollectedLine, TriageButtons, type TriageInfo } from "./ui/triage-buttons";
// Server Action ("use server" file: safe to import from client code), for the Tenders card menu.
export { triagePageAction } from "./server/actions";
export { REGIONS, COUNTRY_NAMES, TED_COUNTRIES, regionCountries, planCountries, batchCountries, isCountryCode, type CountryPlan } from "./rules/geography";
export { certificateFacts, FAA_WAIVERS_URL, parseFaaWaiverList, type FaaWaiverRow } from "./rules/faa";
