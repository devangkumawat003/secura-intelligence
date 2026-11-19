// Server-only public entry of the evidence module.
import "server-only";

export * from "./public-pages"; // paste URL, saved pages, mentions, copies, unread pages
export * from "./public-resolve"; // resolve queue, candidates, link/create/dismiss
export * from "./public-capture"; // sources that are not web pages (pasted text, files, team notes) + event from a source
export * from "./public-media"; // image and video reading (S-local-53): page_media, downloads, video, media save paths
export * from "./public-crm-records"; // FlytForce calls and notes (S-local-82): saveCrmRecordSource
