/** The five sizes an icon is drawn at, with the place each one belongs. */
export const ICON_SIZES = [
  { px: 12, className: "size-3", weight: "bold", use: "Chips, badges and marks inside a control" },
  { px: 14, className: "size-3.5", weight: "regular", use: "Small buttons, dense rows, carets" },
  { px: 16, className: "size-4", weight: "regular", use: "Buttons, menus, fields: the default" },
  { px: 20, className: "size-5", weight: "bold", use: "Page titles, which are semibold" },
  { px: 24, className: "size-6", weight: "regular", use: "Empty states" },
] as const;

/** Regular is 1px thick at 16px and too thin at 12px, so the smallest size is always bold. */
export const ICON_WEIGHTS = [
  { weight: "regular", use: "Beside regular and medium text" },
  { weight: "bold", use: "Beside semibold text, and always at 12px" },
  { weight: "fill", use: "On, selected or playing" },
] as const;

type Meaning = {
  meaning: string;
  glyph: string;
  /** Look-alikes that say the same thing. The kit's test refuses them. */
  insteadOf?: readonly string[];
};

/** One glyph per meaning. Names are Phosphor's. */
export const ICON_MEANINGS = [
  { meaning: "Search", glyph: "MagnifyingGlass" },
  { meaning: "Add", glyph: "Plus", insteadOf: ["PlusCircle", "PlusSquare"] },
  {
    meaning: "Edit",
    glyph: "PencilSimple",
    insteadOf: ["Pencil", "PencilLine", "PencilSimpleLine"],
  },
  { meaning: "Copy", glyph: "Copy", insteadOf: ["CopySimple", "Clipboard"] },
  { meaning: "Duplicate", glyph: "StackPlus" },
  { meaning: "Delete", glyph: "Trash", insteadOf: ["TrashSimple"] },
  { meaning: "Close or remove", glyph: "X" },
  { meaning: "More actions", glyph: "DotsThree", insteadOf: ["DotsThreeVertical"] },
  { meaning: "Drag", glyph: "DotsSixVertical", insteadOf: ["DotsSix"] },
  { meaning: "Filter", glyph: "Funnel", insteadOf: ["FunnelSimple"] },
  { meaning: "Adjust", glyph: "SlidersHorizontal", insteadOf: ["Sliders", "Faders"] },
  { meaning: "Settings", glyph: "GearSix", insteadOf: ["Gear", "GearFine"] },
  { meaning: "Open in a new tab", glyph: "ArrowSquareOut", insteadOf: ["ArrowUpRight"] },
  { meaning: "Go to a page", glyph: "ArrowRight" },
  { meaning: "Go back", glyph: "ArrowLeft" },
  { meaning: "Open a menu or section", glyph: "CaretDown" },
  { meaning: "Previous", glyph: "CaretLeft" },
  { meaning: "Next", glyph: "CaretRight" },
  { meaning: "Sort", glyph: "CaretUpDown" },
  { meaning: "Link", glyph: "LinkSimple", insteadOf: ["Link", "LinkSimpleHorizontal"] },
  { meaning: "Unlink", glyph: "LinkSimpleBreak", insteadOf: ["LinkBreak"] },
  { meaning: "Send", glyph: "PaperPlaneTilt", insteadOf: ["PaperPlane", "PaperPlaneRight"] },
  { meaning: "Upload", glyph: "UploadSimple", insteadOf: ["Upload"] },
  { meaning: "Download", glyph: "DownloadSimple", insteadOf: ["Download"] },
  { meaning: "Refresh", glyph: "ArrowsClockwise", insteadOf: ["ArrowClockwise"] },
  { meaning: "Undo or retry", glyph: "ArrowCounterClockwise" },
  { meaning: "Loading", glyph: "CircleNotch", insteadOf: ["Spinner", "SpinnerGap"] },
  { meaning: "Chosen", glyph: "Check" },
  { meaning: "Success", glyph: "CheckCircle" },
  { meaning: "Error", glyph: "XCircle", insteadOf: ["WarningCircle", "WarningOctagon"] },
  { meaning: "Warning", glyph: "Warning", insteadOf: ["WarningDiamond"] },
  { meaning: "Info", glyph: "Info" },
  { meaning: "AI", glyph: "Sparkle", insteadOf: ["StarFour", "MagicWand"] },
  { meaning: "Date", glyph: "CalendarBlank", insteadOf: ["Calendar", "CalendarDots"] },
  { meaning: "Time", glyph: "Clock" },
  { meaning: "History", glyph: "ClockCounterClockwise" },
  { meaning: "Person", glyph: "User", insteadOf: ["UserCircle"] },
  { meaning: "Team", glyph: "UsersThree", insteadOf: ["Users", "UsersFour"] },
  { meaning: "Email", glyph: "EnvelopeSimple", insteadOf: ["Envelope"] },
  { meaning: "Email, read", glyph: "EnvelopeSimpleOpen", insteadOf: ["EnvelopeOpen"] },
  { meaning: "Comment", glyph: "ChatCircle", insteadOf: ["Chat", "ChatText", "ChatCircleText"] },
  { meaning: "Notification", glyph: "Bell", insteadOf: ["BellSimple"] },
  { meaning: "Folder", glyph: "FolderSimple", insteadOf: ["Folder"] },
  { meaning: "Document", glyph: "FileText" },
  { meaning: "Picture", glyph: "Image", insteadOf: ["ImageSquare"] },
  { meaning: "Locked", glyph: "Lock", insteadOf: ["LockKey", "LockSimple"] },
  { meaning: "Unlocked", glyph: "LockOpen", insteadOf: ["LockKeyOpen", "LockSimpleOpen"] },
  { meaning: "Shown", glyph: "Eye" },
  { meaning: "Hidden", glyph: "EyeSlash", insteadOf: ["EyeClosed"] },
  { meaning: "Priority", glyph: "Flag", insteadOf: ["FlagPennant"] },
  { meaning: "Sidebar", glyph: "SidebarSimple", insteadOf: ["Sidebar"] },
  { meaning: "Menu", glyph: "List" },
] as const satisfies readonly Meaning[];

export type IconGlyph = (typeof ICON_MEANINGS)[number]["glyph"];
