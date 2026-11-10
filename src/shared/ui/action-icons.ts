import {
  ArrowLeftIcon,
  AwardIcon,
  BookmarkIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  ClockIcon,
  CloseIcon,
  DownloadIcon,
  EditIcon,
  ExternalLinkIcon,
  EyeOffIcon,
  FileTextIcon,
  FolderIcon,
  ListChecksIcon,
  LogInIcon,
  PlayIcon,
  PlusIcon,
  RefreshIcon,
  RotateCounterClockWiseIcon,
  SaveIcon,
  SearchIcon,
  SlashIcon,
  SparklesIcon,
  TranslateIcon,
  TrashIcon,
  UnlockIcon,
  UploadIcon,
  UserCheckIcon,
  UserMinusIcon,
  UserXIcon,
  type IconComponent,
} from "@razorpay/blade/components";

/**
 * One meaning, one icon (docs/design.md › "Icons"). Every action button picks
 * its icon from here so the same verb never shows two different icons.
 * Cancel, Close and "Clear filters" stay text-only on purpose.
 */
export const ACTION_ICONS = {
  /** Accept, Approve, Yes same, Keep this one, Looks right, Add as proof. */
  accept: CheckIcon,
  /** Reject, Dismiss, Decline, Not relevant, Not useful. */
  reject: CloseIcon,
  /** Add, Add event/person/organisation/email/source. */
  add: PlusIcon,
  /** Edit, Change, Set by hand. */
  edit: EditIcon,
  /** Save, Save draft, Save change. */
  save: SaveIcon,
  /** Remove, Throw away. */
  remove: TrashIcon,
  /** Run, Run now, Process now. */
  run: PlayIcon,
  /** Sync now, Re-check, Recalculate, Check changes. */
  refresh: RefreshIcon,
  /** Undo, Back to draft, Bring it back. */
  undo: RotateCounterClockWiseIcon,
  search: SearchIcon,
  upload: UploadIcon,
  download: DownloadIcon,
  block: SlashIcon,
  never: EyeOffIcon,
  unblock: UnlockIcon,
  qualify: AwardIcon,
  disqualify: UserXIcon,
  confirmChampion: UserCheckIcon,
  dropChampion: UserMinusIcon,
  markReady: CheckCircleIcon,
  archive: FolderIcon,
  translate: TranslateIcon,
  /** Ask the researcher, Plan the research. */
  ai: SparklesIcon,
  /** Set aside. */
  setAside: BookmarkIcon,
  /** Save for later. */
  later: ClockIcon,
  /** Open and read a saved page. */
  read: FileTextIcon,
  /** Review (n), Show in To do. */
  review: ListChecksIcon,
  previous: ChevronLeftIcon,
  next: ChevronRightIcon,
  expand: ChevronDownIcon,
  collapse: ChevronUpIcon,
  back: ArrowLeftIcon,
  /** Links that open a new tab: put it on the right. */
  external: ExternalLinkIcon,
  signIn: LogInIcon,
} as const satisfies Record<string, IconComponent>;
