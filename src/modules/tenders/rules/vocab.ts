/**
 * Closed lists for register records (S-local-20, owner decision 13). Must
 * match the DB CHECK lists in 20261101210000_s_local_20_21_tenders_bids.sql.
 */
export const REGISTER_KINDS = ["tender", "waiver"] as const;
export type RegisterKind = (typeof REGISTER_KINDS)[number];

/** Adapters a register feed can use (DB CHECK `feed.adapter`). `list_page` reads published permit lists (ENAC, ILT, CASA) and `boamp` France BOAMP, both since S-local-52 (18 Nov 2026). */
export const REGISTER_ADAPTERS = ["ted", "ocds", "rss_atom", "list_page", "faa_part107", "boamp"] as const;
export type RegisterAdapter = (typeof REGISTER_ADAPTERS)[number];
export const BUILT_ADAPTERS: readonly RegisterAdapter[] = ["ted", "ocds", "rss_atom", "faa_part107", "list_page", "boamp"];

/** Where a tender is in its life, as the register states it. */
export const TENDER_LIFECYCLES = ["early", "open", "closed", "awarded", "cancelled"] as const;
export type TenderLifecycle = (typeof TENDER_LIFECYCLES)[number];

/** The board lanes: the lifecycle plus "closing soon", which is computed from the deadline. */
export const TENDER_LANES = ["early", "closing_soon", "open", "closed", "awarded", "cancelled"] as const;
export type TenderLane = (typeof TENDER_LANES)[number];

/** An open tender whose deadline is this many days away or fewer is "closing soon". */
export const CLOSING_SOON_DAYS = 14;

/** Dock makers we name on screen. DJI is the only one that can make a lead (owner decision 2). */
export const DOCK_VENDORS = ["DJI", "Skydio", "Flock Safety", "BRINC", "Axon", "Percepto", "Dock (maker not named)"] as const;
export type DockVendor = (typeof DOCK_VENDORS)[number];

/** A dock the notice names, with the notice's own words around it. */
export type DockWords = { vendor: DockVendor; words: string };

/** The fields a register publishes, parsed by code (never AI) for one notice. */
export type RegisterFields = {
  reference: string | null;
  noticeType: string | null;
  title: string | null;
  partyName: string;
  country: string | null;
  lifecycle: TenderLifecycle | null;
  publishedOn: string | null;
  deadlineAt: string | null;
  awardedOn: string | null;
  contractEnd: string | null;
  amount: number | null;
  currency: string | null;
  cpvCodes: string[];
  supplierNames: string[];
  dockWords: DockWords[];
  /** Waivers (P9d): the certificate's dates and the sections it waives. */
  issuedOn?: string | null;
  expiresOn?: string | null;
  waiverSections?: string[];
};

/**
 * What saveRendered records next to a register page. `titleLanguage` is the
 * language the register gave the title in (ISO 639-3 from TED, "eng" from an
 * English portal); not stored, it decides whether the title is translated.
 */
export type RegisterRecordInput = { kind: RegisterKind; register: string; fields: RegisterFields; titleLanguage?: string | null };

/** An English title needs no translation (TED language keys are ISO 639-3, any case). */
export const isEnglishTitle = (language: string | null | undefined): boolean => !language || /^en(g)?$/i.test(language);
