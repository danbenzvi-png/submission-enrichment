import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  createContext,
  useContext,
  ReactNode,
} from "react";
import {
  X,
  PenSquare,
  Maximize2,
  Menu,
  Plus,
  ArrowUp,
  Sparkles,
  FileText,
  Scale,
  Users,
  BarChart3,
  Zap,
  Copy,
  Check,
  ArrowRightLeft,
  Bookmark,
  Trash2,
  MessageSquare,
  Download,
  Moon,
  Sun,
  GripVertical,
  Search,
  Share2,
  Star,
  Clock,
  Pencil,
  History,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useLocation } from "react-router";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";

/* --- Real Torch logomark from Figma --- */
import imgLogomark from "../../assets/36af66e4e832c1b3130e682dbeff35e4f936797a.png";
import svgPaths from "../../imports/svg-1gvh1cjfvg";

/* ------------------------------------------------------------------ */
/*  Torch Logomark (circular image from design system)                 */
/* ------------------------------------------------------------------ */

function TorchLogomark({ size = 24 }: { size?: number }) {
  return (
    <div
      className="relative shrink-0 overflow-hidden"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: "var(--radius-full)",
      }}
    >
      <img
        src={imgLogomark}
        alt="Torch"
        className="absolute inset-0 object-cover pointer-events-none"
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Full Torch wordmark SVG from Figma                                 */
/* ------------------------------------------------------------------ */

function TorchWordmark() {
  return (
    <div
      style={{ height: "50px", width: "105px", overflow: "hidden" }}
      className="relative shrink-0"
    >
      <svg
        className="block"
        style={{ width: "100%", height: "100%" }}
        fill="none"
        preserveAspectRatio="xMidYMid meet"
        viewBox="0 0 126 60"
      >
        <g id="Layer 1">
          <g id="Group">
            <path d={svgPaths.p12820100} fill="var(--torch-icon-stroke)" />
            <path d={svgPaths.p2bf74c00} fill="var(--torch-icon-stroke)" />
            <path d={svgPaths.p502d900} fill="var(--torch-icon-stroke)" />
            <path d={svgPaths.p271eb100} fill="var(--torch-icon-stroke)" />
            <path d={svgPaths.p23077500} fill="var(--torch-icon-stroke)" />
            <path d={svgPaths.p2b82b8b0} fill="var(--torch-icon-stroke)" />
            <path d={svgPaths.p22707e80} fill="var(--torch-icon-stroke)" />
            <path d={svgPaths.p1853a140} fill="var(--torch-icon-stroke)" />
            <path d={svgPaths.p1d480400} fill="var(--torch-icon-stroke)" />
            <path d={svgPaths.p20bdef00} fill="var(--torch-icon-stroke)" />
            <path d={svgPaths.p25e6d400} fill="var(--torch-icon-stroke)" />
            <path d={svgPaths.p948aa00} fill="var(--torch-icon-stroke)" />
          </g>
          <path d={svgPaths.pb699200} fill="var(--torch-icon-stroke)" />
          <path d={svgPaths.p79173f0} fill="var(--torch-icon-stroke)" />
          <path d={svgPaths.p1410b00} fill="var(--torch-icon-stroke)" />
          <path d={svgPaths.p17ce2600} fill="var(--torch-icon-stroke)" />
          <path d={svgPaths.p6b77500} fill="var(--torch-icon-stroke)" />
          <g id="Group_2">
            <path d={svgPaths.p1c537780} fill="var(--torch-icon-stroke)" />
            <path d={svgPaths.p1d737080} fill="var(--torch-icon-stroke)" />
          </g>
        </g>
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page context map                                                   */
/* ------------------------------------------------------------------ */

interface PageContext {
  label: string;
  icon: ReactNode;
  prompts: string[];
}

const PAGE_CONTEXT_MAP: Record<string, PageContext> = {
  "/": {
    label: "Starting Screen",
    icon: <Zap size={12} />,
    prompts: [
      "How do I start a new submission?",
      "What data sources are supported?",
      "Explain the enrichment workflow",
      "What does each block do?",
    ],
  },
  "/entity-validation": {
    label: "Entity Validation",
    icon: <FileText size={12} />,
    prompts: [
      "Validate this entity's SEC filings",
      "What subsidiaries does this company have?",
      "Are there any regulatory actions against this entity?",
      "Compare this entity's industry classification",
    ],
  },
  "/model-output": {
    label: "Model Output",
    icon: <Scale size={12} />,
    prompts: [
      "Summarize the cause of action for this case",
      "What is the estimated damages methodology?",
      "Are there similar cases with higher settlements?",
      "Explain the jurisdiction selection rationale",
    ],
  },
  "/peer-criteria": {
    label: "Peer Criteria",
    icon: <Users size={12} />,
    prompts: [
      "Suggest optimal peer criteria for this industry",
      "What revenue range best matches this defendant?",
      "Should I include international peers?",
      "How does market cap affect peer selection?",
    ],
  },
  "/peer-group": {
    label: "Peer Group",
    icon: <Users size={12} />,
    prompts: [
      "Analyze the selected peer group composition",
      "Which peers have the highest litigation exposure?",
      "Are there missing peers I should consider?",
      "Compare peer group to industry benchmarks",
    ],
  },
};

/* ------------------------------------------------------------------ */
/*  Pinned message type                                                */
/* ------------------------------------------------------------------ */

interface PinnedMessage {
  id: string;
  content: string;
  pageLabel: string;
  timestamp: string; // ISO string for serialization
}

/* ------------------------------------------------------------------ */
/*  localStorage helpers                                               */
/* ------------------------------------------------------------------ */

const LS_KEY_PINNED = "torch_pinned_messages";
const LS_KEY_DARK = "torch_dark_mode";
const LS_KEY_FAVORITES = "torch_favorite_prompts";
const LS_KEY_RECENT = "torch_recent_prompts";
const MAX_RECENT = 8;

interface FavoritePrompt {
  id: string;
  text: string;
  source: string; // page label or "Custom"
  edited?: boolean;
}

interface RecentPrompt {
  id: string;
  text: string;
  source: string;
  usedAt: string; // ISO string
}

function loadPinned(): PinnedMessage[] {
  try {
    const raw = localStorage.getItem(LS_KEY_PINNED);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function savePinned(msgs: PinnedMessage[]) {
  try {
    localStorage.setItem(LS_KEY_PINNED, JSON.stringify(msgs));
  } catch { /* quota exceeded, ignore */ }
}

function loadDarkPref(): boolean {
  try {
    return localStorage.getItem(LS_KEY_DARK) === "true";
  } catch {
    return false;
  }
}

function saveDarkPref(v: boolean) {
  try {
    localStorage.setItem(LS_KEY_DARK, String(v));
  } catch { /* ignore */ }
}

function loadFavorites(): FavoritePrompt[] {
  try {
    const raw = localStorage.getItem(LS_KEY_FAVORITES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveFavorites(favs: FavoritePrompt[]) {
  try {
    localStorage.setItem(LS_KEY_FAVORITES, JSON.stringify(favs));
  } catch { /* quota exceeded, ignore */ }
}

function loadRecent(): RecentPrompt[] {
  try {
    const raw = localStorage.getItem(LS_KEY_RECENT);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecent(items: RecentPrompt[]) {
  try {
    localStorage.setItem(LS_KEY_RECENT, JSON.stringify(items));
  } catch { /* quota exceeded, ignore */ }
}

function generateFavoritesExportText(favs: FavoritePrompt[]): string {
  const header = `Torch AI — Favorite Prompts\nExported: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}\n${"—".repeat(48)}\n\n`;
  return header + favs.map((f, i) => `[${i + 1}] ${f.source.toUpperCase()}\n${f.text}\n`).join("\n");
}

function formatTimestamp(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/* ------------------------------------------------------------------ */
/*  Dark mode color resolver                                           */
/* ------------------------------------------------------------------ */

function useTorchColors(isDark: boolean) {
  return useMemo(
    () => ({
      panelBg: isDark ? "var(--torch-dark-panel-bg)" : "var(--torch-body-bg)",
      surface: isDark ? "var(--torch-dark-surface)" : "var(--torch-card-bg)",
      surfaceHover: isDark ? "var(--torch-dark-surface-hover)" : "var(--bg-primary-alt)",
      border: isDark ? "var(--torch-dark-border)" : "var(--torch-card-border)",
      borderSubtle: isDark ? "var(--torch-dark-border-subtle)" : "var(--torch-card-border)",
      textPrimary: isDark ? "var(--torch-dark-text-primary)" : "var(--torch-light-text-primary)",
      textSecondary: isDark ? "var(--torch-dark-text-secondary)" : "var(--torch-light-text-secondary)",
      textTertiary: isDark ? "var(--torch-dark-text-tertiary)" : "var(--text-tertiary)",
      textQuaternary: isDark ? "var(--torch-dark-text-quaternary)" : "var(--torch-light-text-quaternary)",
      inputBg: isDark ? "var(--torch-dark-input-bg)" : "var(--torch-body-bg)",
      bubbleUser: isDark ? "var(--torch-dark-bubble-user)" : "var(--bg-brand-solid)",
      bubbleAi: isDark ? "var(--torch-dark-bubble-ai)" : "var(--torch-card-bg)",
      chatBg: isDark ? "var(--torch-dark-chat-bg)" : "var(--torch-chat-bg)",
      fgIcon: isDark ? "var(--torch-dark-text-tertiary)" : "var(--torch-icon-stroke)",
      fgIconHover: isDark ? "var(--torch-dark-text-secondary)" : "var(--torch-light-fg-icon-hover)",
      cardBg: isDark ? "var(--torch-dark-card-bg)" : "var(--torch-card-bg)",
      cardBorder: isDark ? "var(--torch-dark-card-border)" : "var(--torch-card-border)",
    }),
    [isDark]
  );
}

/* ------------------------------------------------------------------ */
/*  Context                                                            */
/* ------------------------------------------------------------------ */

interface TorchContextValue {
  isOpen: boolean;
  toggle: () => void;
  open: () => void;
  close: () => void;
  hasUnread: boolean;
  markRead: () => void;
  setHasUnread: (v: boolean) => void;
  pinnedMessages: PinnedMessage[];
  pinMessage: (content: string, pageLabel: string) => void;
  unpinMessage: (id: string) => void;
  reorderPinned: (from: number, to: number) => void;
  torchDark: boolean;
  toggleTorchDark: () => void;
  favoritePrompts: FavoritePrompt[];
  addFavorite: (text: string, source: string) => void;
  removeFavorite: (id: string) => void;
  isFavorite: (text: string) => boolean;
  reorderFavorites: (from: number, to: number) => void;
  clearAllFavorites: () => void;
  updateFavorite: (id: string, newText: string) => void;
  recentPrompts: RecentPrompt[];
  addRecentPrompt: (text: string, source: string) => void;
  clearRecentPrompts: () => void;
}

const TorchContext = createContext<TorchContextValue>({
  isOpen: false,
  toggle: () => {},
  open: () => {},
  close: () => {},
  hasUnread: false,
  markRead: () => {},
  setHasUnread: () => {},
  pinnedMessages: [],
  pinMessage: () => {},
  unpinMessage: () => {},
  reorderPinned: () => {},
  torchDark: false,
  toggleTorchDark: () => {},
  favoritePrompts: [],
  addFavorite: () => {},
  removeFavorite: () => {},
  isFavorite: () => false,
  reorderFavorites: () => {},
  clearAllFavorites: () => {},
  updateFavorite: () => {},
  recentPrompts: [],
  addRecentPrompt: () => {},
  clearRecentPrompts: () => {},
});

export function useTorch() {
  return useContext(TorchContext);
}

export function TorchProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(true);
  const [hasUnread, setHasUnread] = useState(false);
  const [pinnedMessages, setPinnedMessages] = useState<PinnedMessage[]>(loadPinned);
  const [torchDark, setTorchDark] = useState(loadDarkPref);
  const [favoritePrompts, setFavoritePrompts] = useState<FavoritePrompt[]>(loadFavorites);
  const [recentPrompts, setRecentPrompts] = useState<RecentPrompt[]>(loadRecent);

  // Persist pinned
  useEffect(() => { savePinned(pinnedMessages); }, [pinnedMessages]);
  // Persist dark
  useEffect(() => { saveDarkPref(torchDark); }, [torchDark]);
  // Persist favorites
  useEffect(() => { saveFavorites(favoritePrompts); }, [favoritePrompts]);
  // Persist recent
  useEffect(() => { saveRecent(recentPrompts); }, [recentPrompts]);

  const toggle = useCallback(() => setIsOpen((v) => !v), []);
  const open = useCallback(() => { setIsOpen(true); setHasUnread(false); }, []);
  const close = useCallback(() => setIsOpen(false), []);
  const markRead = useCallback(() => setHasUnread(false), []);
  const toggleTorchDark = useCallback(() => setTorchDark((v) => !v), []);

  const pinMessage = useCallback((content: string, pageLabel: string) => {
    setPinnedMessages((prev) => {
      if (prev.some((p) => p.content === content)) return prev;
      return [...prev, { id: `pin-${Date.now()}`, content, pageLabel, timestamp: new Date().toISOString() }];
    });
  }, []);

  const unpinMessage = useCallback((id: string) => {
    setPinnedMessages((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const reorderPinned = useCallback((from: number, to: number) => {
    setPinnedMessages((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
  }, []);

  const addFavorite = useCallback((text: string, source: string) => {
    setFavoritePrompts((prev) => {
      if (prev.some((f) => f.text === text)) return prev;
      return [...prev, { id: `fav-${Date.now()}`, text, source }];
    });
  }, []);

  const removeFavorite = useCallback((id: string) => {
    setFavoritePrompts((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const isFavorite = useCallback((text: string) => {
    return favoritePrompts.some((f) => f.text === text);
  }, [favoritePrompts]);

  const reorderFavorites = useCallback((from: number, to: number) => {
    setFavoritePrompts((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
  }, []);

  const clearAllFavorites = useCallback(() => {
    setFavoritePrompts([]);
  }, []);

  const updateFavorite = useCallback((id: string, newText: string) => {
    setFavoritePrompts((prev) => prev.map((f) => f.id === id ? { ...f, text: newText, edited: true } : f));
  }, []);

  const addRecentPrompt = useCallback((text: string, source: string) => {
    setRecentPrompts((prev) => {
      const filtered = prev.filter((r) => r.text !== text);
      const newItem: RecentPrompt = { id: `recent-${Date.now()}`, text, source, usedAt: new Date().toISOString() };
      return [newItem, ...filtered].slice(0, MAX_RECENT);
    });
  }, []);

  const clearRecentPrompts = useCallback(() => {
    setRecentPrompts([]);
  }, []);

  const ctx = useMemo(() => ({
    isOpen, toggle, open, close, hasUnread, markRead, setHasUnread,
    pinnedMessages, pinMessage, unpinMessage, reorderPinned,
    torchDark, toggleTorchDark,
    favoritePrompts, addFavorite, removeFavorite, isFavorite,
    reorderFavorites, clearAllFavorites, updateFavorite,
    recentPrompts, addRecentPrompt, clearRecentPrompts,
  }), [isOpen, toggle, open, close, hasUnread, markRead, setHasUnread,
    pinnedMessages, pinMessage, unpinMessage, reorderPinned, torchDark, toggleTorchDark,
    favoritePrompts, addFavorite, removeFavorite, isFavorite,
    reorderFavorites, clearAllFavorites, updateFavorite,
    recentPrompts, addRecentPrompt, clearRecentPrompts]);

  return <TorchContext.Provider value={ctx}>{children}</TorchContext.Provider>;
}

/* ------------------------------------------------------------------ */
/*  Chat message type                                                  */
/* ------------------------------------------------------------------ */

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
}

/* ------------------------------------------------------------------ */
/*  Contextual AI responses                                            */
/* ------------------------------------------------------------------ */

const CONTEXTUAL_RESPONSES: Record<string, string[]> = {
  "/": [
    "Welcome to Submission Enrichment! I can help you navigate the platform, understand the workflow, or answer questions about litigation intelligence.",
    "This is the starting screen where you can create new submissions, resume saved drafts, or review recent analyses.",
  ],
  "/entity-validation": [
    "I've reviewed the entity data. Acme Corporation is registered in Delaware with operations across 12 states. Their most recent 10-K filing shows $2.1B in revenue.",
    "Based on SEC EDGAR data, this entity has 3 active subsidiaries that may be relevant to the litigation.",
    "The entity's SIC code (3559 — Special Industry Machinery) places it in a sector with elevated environmental and product liability risk profiles.",
  ],
  "/model-output": [
    "The submission breaks down into a manufacturing defect claim under strict liability. Historical data shows similar cases settle at 18-25% of estimated damages.",
    "The jurisdiction analysis shows Federal court would be favorable here. Similar manufacturing cases in this district have a 72% plaintiff success rate.",
  ],
  "/peer-criteria": [
    "For the manufacturing sector with $2.1B revenue, I'd recommend setting peer criteria to: Revenue $1B-$5B, same 2-digit SIC code, U.S.-domiciled.",
    "Market cap is a useful secondary filter here. Companies in this revenue range typically have market caps between $3B and $8B.",
  ],
  "/peer-group": [
    "The current peer group of 8 companies has strong revenue correlation (r=0.87) with the target entity.",
    "I'd recommend adding 1-2 more peers from the industrial machinery sub-sector to strengthen the comparison set.",
  ],
  "/model-output-results": [
    "The model output shows a confidence score of 78%, driven primarily by strong peer group correlation and favorable jurisdictional precedent.",
    "Key risk factors identified: (1) prior regulatory violations, (2) documented product failures, (3) favorable judicial district.",
  ],
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const OVERLAY_BREAKPOINT = 1024;
const PANEL_WIDTH = 360;
const EXPANDED_WIDTH = 520;
const PINNED_DND_TYPE = "TORCH_PINNED";
const FAVORITE_DND_TYPE = "TORCH_FAVORITE";
const TORCH_FONT = "var(--torch-font-body)";

function useIsSmallScreen() {
  const [isSmall, setIsSmall] = useState(
    typeof window !== "undefined" ? window.innerWidth < OVERLAY_BREAKPOINT : false
  );
  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${OVERLAY_BREAKPOINT - 1}px)`);
    const handler = (e: MediaQueryListEvent) => setIsSmall(e.matches);
    mql.addEventListener("change", handler);
    setIsSmall(mql.matches);
    return () => mql.removeEventListener("change", handler);
  }, []);
  return isSmall;
}

function generateExportText(pinned: PinnedMessage[]): string {
  const header = `Torch AI — Saved Responses\nExported: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}\n${"—".repeat(48)}\n\n`;
  return header + pinned.map((p, i) => `[${i + 1}] ${p.pageLabel.toUpperCase()}\n${p.content}\n`).join("\n");
}

function generateConversationExport(messages: ChatMessage[], pageName: string): string {
  const header = `Torch AI — Conversation Export\nPage: ${pageName}\nExported: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}\n${"—".repeat(48)}\n\n`;
  return header + messages
    .filter((m) => m.role !== "system")
    .map((m) => `[${m.role === "user" ? "You" : "Torch"}] ${m.content}`)
    .join("\n\n");
}

function downloadTxt(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ------------------------------------------------------------------ */
/*  Torch Panel                                                        */
/* ------------------------------------------------------------------ */

export function TorchPanel() {
  const torch = useTorch();
  const {
    isOpen, close, pinMessage, pinnedMessages, unpinMessage,
    setHasUnread, reorderPinned, torchDark, toggleTorchDark,
    favoritePrompts, addFavorite, removeFavorite, isFavorite,
    reorderFavorites, clearAllFavorites, updateFavorite,
    recentPrompts, addRecentPrompt, clearRecentPrompts,
  } = torch;

  const c = useTorchColors(torchDark);
  const location = useLocation();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showPinned, setShowPinned] = useState(false);
  const [pinSearch, setPinSearch] = useState("");
  const [showAddFavorite, setShowAddFavorite] = useState(false);
  const [newFavoriteText, setNewFavoriteText] = useState("");
  const [showFavoritesMgr, setShowFavoritesMgr] = useState(false);
  const [favSearch, setFavSearch] = useState("");
  const [recentCollapsed, setRecentCollapsed] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isSmallScreen = useIsSmallScreen();

  const historyMapRef = useRef<Map<string, ChatMessage[]>>(new Map());
  const prevPathRef = useRef<string>(location.pathname);

  const pageContext = useMemo(
    () => PAGE_CONTEXT_MAP[location.pathname] ?? null,
    [location.pathname]
  );

  // Route change
  useEffect(() => {
    const prev = prevPathRef.current;
    const next = location.pathname;
    if (prev === next) return;
    if (messages.length > 0) historyMapRef.current.set(prev, [...messages]);
    const restored = historyMapRef.current.get(next) ?? [];
    const hadChat = messages.length > 0;
    const ctx = PAGE_CONTEXT_MAP[next];
    if (hadChat && ctx) {
      setMessages([...restored, { id: `ctx-${Date.now()}`, role: "system", content: `Context switched to ${ctx.label}`, timestamp: new Date() }]);
    } else {
      setMessages(restored);
    }
    if (!isOpen && hadChat) setHasUnread(true);
    prevPathRef.current = next;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  useEffect(() => {
    if (messages.length > 0) historyMapRef.current.set(location.pathname, [...messages]);
  }, [messages, location.pathname]);

  const markUnreadIfClosed = useCallback(() => {
    if (!isOpen) setHasUnread(true);
  }, [isOpen, setHasUnread]);

  useEffect(() => { if (isOpen) torch.markRead(); }, [isOpen]); // eslint-disable-line

  const isOverlay = isSmallScreen || isExpanded;
  const effectiveWidth = isExpanded ? EXPANDED_WIDTH : PANEL_WIDTH;

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + "px";
    }
  }, [inputValue]);

  useEffect(() => {
    if (!showMenu) return;
    const h = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowMenu(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [showMenu]);

  const handleSend = useCallback((text?: string) => {
    const content = (text ?? inputValue).trim();
    if (!content) return;
    const currentSource = pageContext?.label ?? "General";
    addRecentPrompt(content, currentSource);
    setMessages((prev) => [...prev, { id: `user-${Date.now()}`, role: "user", content, timestamp: new Date() }]);
    setInputValue("");
    setIsTyping(true);
    const resp = CONTEXTUAL_RESPONSES[location.pathname] ?? Object.values(CONTEXTUAL_RESPONSES).flat();
    setTimeout(() => {
      setMessages((prev) => [...prev, { id: `ai-${Date.now()}`, role: "assistant", content: resp[Math.floor(Math.random() * resp.length)], timestamp: new Date() }]);
      setIsTyping(false);
      markUnreadIfClosed();
    }, 1200 + Math.random() * 800);
  }, [inputValue, location.pathname, markUnreadIfClosed, pageContext, addRecentPrompt]);

  const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } };
  const handleNewChat = useCallback(() => { historyMapRef.current.delete(location.pathname); setMessages([]); setInputValue(""); }, [location.pathname]);
  const handleClearAll = useCallback(() => { historyMapRef.current.clear(); setMessages([]); setInputValue(""); setShowMenu(false); }, []);
  const handlePinMessage = useCallback((content: string) => { pinMessage(content, pageContext?.label ?? "Unknown"); }, [pageContext, pinMessage]);

  const handleShareConversation = useCallback(() => {
    const realMessages = messages.filter((m) => m.role !== "system");
    if (realMessages.length === 0) return;
    const text = generateConversationExport(messages, pageContext?.label ?? "Torch");
    downloadTxt(text, `torch-conversation-${Date.now()}.txt`);
    setShowMenu(false);
  }, [messages, pageContext]);

  const hasMessages = messages.length > 0;
  const totalConversations = historyMapRef.current.size;

  // Filtered pinned
  const filteredPinned = useMemo(() => {
    if (!pinSearch.trim()) return pinnedMessages;
    const q = pinSearch.toLowerCase();
    return pinnedMessages.filter((p) => p.content.toLowerCase().includes(q) || p.pageLabel.toLowerCase().includes(q));
  }, [pinnedMessages, pinSearch]);

  // Filtered favorites for manage view
  const filteredFavorites = useMemo(() => {
    if (!favSearch.trim()) return favoritePrompts;
    const q = favSearch.toLowerCase();
    return favoritePrompts.filter((f) => f.text.toLowerCase().includes(q) || f.source.toLowerCase().includes(q));
  }, [favoritePrompts, favSearch]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showMenu) setShowMenu(false);
        else if (showPinned) setShowPinned(false);
        else if (showFavoritesMgr) { setShowFavoritesMgr(false); setFavSearch(""); }
        else if (isOpen) close();
      }
    };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [isOpen, close, showMenu, showPinned, showFavoritesMgr]);

  /* ---- Pinned panel ---- */
  const pinnedPanel = showPinned && (
    <DndProvider backend={HTML5Backend}>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
          className="flex flex-col shrink-0"
          style={{
            borderBottom: `1px solid ${c.border}`,
            backgroundColor: c.surface,
            maxHeight: "300px",
            overflowY: "auto",
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between" style={{ padding: "var(--spacing-lg) var(--spacing-xl)" }}>
            <div className="flex items-center" style={{ gap: "var(--spacing-sm)" }}>
              <Bookmark size={14} style={{ color: "var(--torch-accent)" }} fill="var(--torch-accent)" />
              <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-semibold)", color: c.textPrimary, lineHeight: "var(--line-height-xs)" }}>
                Saved ({pinnedMessages.length})
              </span>
            </div>
            <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
              {pinnedMessages.length > 0 && (
                <>
                  <SmallIconButton icon={<Download size={13} />} label="Export .txt" onClick={() => downloadTxt(generateExportText(pinnedMessages), `torch-saved-${Date.now()}.txt`)} c={c} />
                  <CopyAllButton pinnedMessages={pinnedMessages} c={c} />
                </>
              )}
              <SmallIconButton icon={<X size={14} />} label="Close" onClick={() => { setShowPinned(false); setPinSearch(""); }} c={c} />
            </div>
          </div>

          {/* Search */}
          {pinnedMessages.length > 2 && (
            <div style={{ padding: "0 var(--spacing-xl) var(--spacing-lg)" }}>
              <div className="flex items-center" style={{
                gap: "var(--spacing-sm)",
                padding: "var(--spacing-sm) var(--spacing-lg)",
                borderRadius: "var(--radius-darrow-md)",
                border: `1px solid ${c.border}`,
                backgroundColor: c.panelBg,
              }}>
                <Search size={13} style={{ color: c.textQuaternary, flexShrink: 0 }} />
                <input
                  value={pinSearch}
                  onChange={(e) => setPinSearch(e.target.value)}
                  placeholder="Filter saved responses..."
                  style={{
                    border: "none", outline: "none", backgroundColor: "transparent", flex: 1,
                    fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-normal)",
                    color: c.textPrimary, lineHeight: "var(--line-height-xs)",
                  }}
                />
                {pinSearch && (
                  <button onClick={() => setPinSearch("")} style={{ border: "none", background: "transparent", cursor: "pointer", color: c.textQuaternary, display: "flex", padding: 0 }}>
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>
          )}

          {filteredPinned.length === 0 ? (
            <div style={{ padding: "var(--spacing-lg) var(--spacing-xl) var(--spacing-xl)" }}>
              <p style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-normal)", color: c.textQuaternary, lineHeight: "var(--line-height-xs)", margin: 0, textAlign: "center" }}>
                {pinSearch ? "No results found." : "No saved responses yet. Bookmark important Torch responses."}
              </p>
            </div>
          ) : (
            <div className="flex flex-col" style={{ padding: "0 var(--spacing-xl) var(--spacing-lg)", gap: "var(--spacing-md)" }}>
              {filteredPinned.map((pin) => {
                const originalIndex = pinnedMessages.findIndex((p) => p.id === pin.id);
                return (
                  <DraggablePinCard key={pin.id} pin={pin} index={originalIndex} onRemove={unpinMessage} onReorder={reorderPinned} c={c} />
                );
              })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </DndProvider>
  );

  /* ---- Favorites Manager panel ---- */
  const favoritesManagerPanel = showFavoritesMgr && (
    <DndProvider backend={HTML5Backend}>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
          className="flex flex-col shrink-0"
          style={{
            borderBottom: `1px solid ${c.border}`,
            backgroundColor: c.surface,
            maxHeight: "360px",
            overflowY: "auto",
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between" style={{ padding: "var(--spacing-lg) var(--spacing-xl)" }}>
            <div className="flex items-center" style={{ gap: "var(--spacing-sm)" }}>
              <Star size={14} style={{ color: "var(--torch-accent)" }} fill="var(--torch-accent)" />
              <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-semibold)", color: c.textPrimary, lineHeight: "var(--line-height-xs)" }}>
                Favorites ({favoritePrompts.length})
              </span>
            </div>
            <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
              {favoritePrompts.length > 0 && (
                <>
                  <SmallIconButton icon={<Download size={13} />} label="Export favorites" onClick={() => downloadTxt(generateFavoritesExportText(favoritePrompts), `torch-favorites-${Date.now()}.txt`)} c={c} />
                  <CopyFavoritesButton favorites={favoritePrompts} c={c} />
                  <SmallIconButton icon={<Trash2 size={13} style={{ color: "var(--fg-error-primary)" }} />} label="Clear all favorites" onClick={() => { clearAllFavorites(); setShowFavoritesMgr(false); setFavSearch(""); }} c={c} />
                </>
              )}
              <SmallIconButton icon={<X size={14} />} label="Close" onClick={() => { setShowFavoritesMgr(false); setFavSearch(""); }} c={c} />
            </div>
          </div>

          {/* Search */}
          {favoritePrompts.length > 2 && (
            <div style={{ padding: "0 var(--spacing-xl) var(--spacing-lg)" }}>
              <div className="flex items-center" style={{
                gap: "var(--spacing-sm)",
                padding: "var(--spacing-sm) var(--spacing-lg)",
                borderRadius: "var(--radius-darrow-md)",
                border: `1px solid ${c.border}`,
                backgroundColor: c.panelBg,
              }}>
                <Search size={13} style={{ color: c.textQuaternary, flexShrink: 0 }} />
                <input
                  value={favSearch}
                  onChange={(e) => setFavSearch(e.target.value)}
                  placeholder="Filter favorites..."
                  style={{
                    border: "none", outline: "none", backgroundColor: "transparent", flex: 1,
                    fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-normal)",
                    color: c.textPrimary, lineHeight: "var(--line-height-xs)",
                  }}
                />
                {favSearch && (
                  <button onClick={() => setFavSearch("")} style={{ border: "none", background: "transparent", cursor: "pointer", color: c.textQuaternary, display: "flex", padding: 0 }}>
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>
          )}

          {filteredFavorites.length === 0 ? (
            <div style={{ padding: "var(--spacing-lg) var(--spacing-xl) var(--spacing-xl)" }}>
              <p style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-normal)", color: c.textQuaternary, lineHeight: "var(--line-height-xs)", margin: 0, textAlign: "center" }}>
                {favSearch ? "No matching favorites." : "No favorite prompts yet. Star prompts to save them here."}
              </p>
            </div>
          ) : (
            <div className="flex flex-col" style={{ padding: "0 var(--spacing-xl) var(--spacing-lg)", gap: "var(--spacing-md)" }}>
              {filteredFavorites.map((fav) => {
                const originalIndex = favoritePrompts.findIndex((f) => f.id === fav.id);
                return (
                  <DraggableFavoriteCard key={fav.id} fav={fav} index={originalIndex} onRemove={removeFavorite} onReorder={reorderFavorites} onUpdate={updateFavorite} c={c} />
                );
              })}
            </div>
          )}

          {/* Bulk actions footer */}
          {favoritePrompts.length > 1 && (
            <div className="flex items-center justify-between" style={{ padding: "var(--spacing-lg) var(--spacing-xl)", borderTop: `1px solid ${c.border}` }}>
              <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-normal)", color: c.textQuaternary, lineHeight: "var(--line-height-tiny)" }}>
                Drag to reorder
              </span>
              <button onClick={() => { clearAllFavorites(); setShowFavoritesMgr(false); setFavSearch(""); }}
                className="flex items-center"
                style={{
                  gap: "var(--spacing-xs)", padding: "var(--spacing-xs) var(--spacing-md)",
                  border: "none", backgroundColor: "transparent", cursor: "pointer",
                  borderRadius: "var(--radius-darrow-sm)", transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--bg-error-primary)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}>
                <Trash2 size={12} style={{ color: "var(--fg-error-primary)" }} />
                <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-medium)", color: "var(--text-error-primary)", lineHeight: "var(--line-height-xs)" }}>
                  Remove all
                </span>
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </DndProvider>
  );

  /* ---- Panel content ---- */
  const panelContent = (
    <>
      {/* Header — dark navy per Figma */}
      <div className="flex items-center justify-between shrink-0"
        style={{ height: "44px", padding: "0 var(--spacing-lg)", backgroundColor: "var(--torch-bg)", borderBottom: "1px solid var(--torch-header-border)" }}>
        <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
          <TorchLogomark size={24} />
          <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-base)", fontWeight: "var(--font-weight-bold)", color: "var(--torch-text)", lineHeight: "var(--line-height-xs)" }}>
            Torch
          </span>
        </div>
        <button onClick={close} aria-label="Close Torch panel" className="flex items-center justify-center"
          style={{ width: "24px", height: "24px", border: "none", backgroundColor: "transparent", cursor: "pointer", borderRadius: "var(--radius-darrow-md)", transition: "background-color 0.15s ease" }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--torch-accent-muted)")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}>
          <X size={16} style={{ color: "var(--torch-text-muted)" }} />
        </button>
      </div>

      {/* Toolbar — white bg matching Figma */}
      <div className="flex items-center justify-between shrink-0"
        style={{ height: "48px", padding: "0 var(--spacing-md)", borderBottom: `1px solid ${c.border}`, backgroundColor: c.panelBg, position: "relative" }}>
        <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
          <TbBtn icon={<Maximize2 size={20} />} label="Expand" active={isExpanded} onClick={() => setIsExpanded((v) => !v)} c={c} />
          <TbBtn icon={<PenSquare size={20} />} label="New chat" onClick={handleNewChat} c={c} />
        </div>
        <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
          <TbBtn icon={<Star size={20} />} label="Favorites" active={showFavoritesMgr} badge={favoritePrompts.length > 0 ? favoritePrompts.length : undefined} onClick={() => { setShowFavoritesMgr((v) => !v); if (showPinned) setShowPinned(false); }} c={c} />
          <TbBtn icon={<Bookmark size={20} />} label="Saved" active={showPinned} badge={pinnedMessages.length > 0 ? pinnedMessages.length : undefined} onClick={() => { setShowPinned((v) => !v); if (showFavoritesMgr) setShowFavoritesMgr(false); }} c={c} />
          <div style={{ position: "relative" }} ref={menuRef}>
            <TbBtn icon={<Menu size={20} />} label="Menu" active={showMenu} onClick={() => setShowMenu((v) => !v)} c={c} />
            <AnimatePresence>
              {showMenu && (
                <motion.div initial={{ opacity: 0, y: -4, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.96 }} transition={{ duration: 0.12 }}
                  className="flex flex-col"
                  style={{ position: "absolute", right: 0, top: "calc(100% + var(--spacing-xs))", minWidth: "220px", backgroundColor: c.panelBg, border: `1px solid ${c.border}`, borderRadius: "var(--radius-darrow-md)", boxShadow: "var(--shadow-lg)", zIndex: 100, overflow: "hidden" }}>
                  <MBtn icon={<MessageSquare size={14} />} label={`Conversations (${totalConversations})`} onClick={() => setShowMenu(false)} c={c} disabled />
                  {favoritePrompts.length > 0 && (
                    <>
                      <div style={{ height: "1px", backgroundColor: c.border }} />
                      <MBtn icon={<Star size={14} style={{ color: "var(--torch-accent)" }} />} label={`Manage favorites (${favoritePrompts.length})`} onClick={() => { setShowFavoritesMgr(true); setShowMenu(false); }} c={c} />
                      <div style={{ height: "1px", backgroundColor: c.border }} />
                      <MBtn icon={<Download size={14} />} label="Export favorites" onClick={() => { downloadTxt(generateFavoritesExportText(favoritePrompts), `torch-favorites-${Date.now()}.txt`); setShowMenu(false); }} c={c} />
                    </>
                  )}
                  <div style={{ height: "1px", backgroundColor: c.border }} />
                  <MBtn icon={torchDark ? <Sun size={14} /> : <Moon size={14} />} label={torchDark ? "Light mode" : "Dark mode"} onClick={() => { toggleTorchDark(); setShowMenu(false); }} c={c} />
                  {hasMessages && (
                    <>
                      <div style={{ height: "1px", backgroundColor: c.border }} />
                      <MBtn icon={<Share2 size={14} style={{ color: "var(--torch-accent)" }} />} label="Share conversation" onClick={handleShareConversation} c={c} />
                    </>
                  )}
                  {pinnedMessages.length > 0 && (
                    <>
                      <div style={{ height: "1px", backgroundColor: c.border }} />
                      <MBtn icon={<Download size={14} />} label="Export saved responses" onClick={() => { downloadTxt(generateExportText(pinnedMessages), `torch-saved-${Date.now()}.txt`); setShowMenu(false); }} c={c} />
                    </>
                  )}
                  <div style={{ height: "1px", backgroundColor: c.border }} />
                  <MBtn icon={<Trash2 size={14} style={{ color: "var(--fg-error-primary)" }} />} label="Clear all conversations" onClick={handleClearAll} c={c} destructive />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {pinnedPanel}
      {favoritesManagerPanel}

      {/* Chat area — warm bg matching Figma */}
      <div className="flex flex-col flex-1" style={{ overflow: "hidden", minHeight: 0, backgroundColor: c.panelBg }}>
        <div className="flex-1" style={{ overflowY: "auto", padding: "var(--spacing-xl)" }}>
          {!hasMessages ? (
            <div className="flex flex-col items-center justify-end" style={{ height: "100%", paddingBottom: "var(--spacing-3xl)" }}>
              {/* Full wordmark from Figma */}
              <div style={{ marginBottom: "var(--spacing-3xl)" }}>
                <TorchWordmark />
              </div>

              {/* Favorite prompts section */}
              {favoritePrompts.length > 0 && (
                <div className="flex flex-col w-full" style={{ gap: "var(--spacing-md)", marginBottom: "var(--spacing-xl)" }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center" style={{ gap: "var(--spacing-sm)" }}>
                      <Star size={12} style={{ color: "var(--torch-accent)" }} fill="var(--torch-accent)" />
                      <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-semibold)", color: c.textQuaternary, lineHeight: "var(--line-height-tiny)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                        Favorites ({favoritePrompts.length})
                      </span>
                    </div>
                    <button onClick={() => setShowFavoritesMgr(true)} aria-label="Manage favorites" title="Manage favorites"
                      className="flex items-center justify-center"
                      style={{ width: "20px", height: "20px", border: "none", backgroundColor: "transparent", cursor: "pointer", borderRadius: "var(--radius-xs)", color: c.textQuaternary, transition: "all 0.15s ease" }}
                      onMouseEnter={(e) => { e.currentTarget.style.color = c.fgIconHover; e.currentTarget.style.backgroundColor = c.surfaceHover; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = c.textQuaternary; e.currentTarget.style.backgroundColor = "transparent"; }}>
                      <Menu size={12} />
                    </button>
                  </div>
                  {favoritePrompts.map((fav) => (
                    <PromptCard key={fav.id} text={fav.text} onClick={() => handleSend(fav.text)} c={c}
                      isFavorited onToggleFavorite={() => removeFavorite(fav.id)} source={fav.source} />
                  ))}
                </div>
              )}

              {/* Add custom favorite input */}
              {showAddFavorite ? (
                <div className="flex flex-col w-full" style={{ gap: "var(--spacing-md)", marginBottom: "var(--spacing-xl)" }}>
                  <div className="flex items-center" style={{
                    gap: "var(--spacing-sm)", padding: "var(--spacing-lg)",
                    borderRadius: "var(--radius-darrow-xl)", border: `1px solid ${c.cardBorder}`,
                    backgroundColor: c.cardBg,
                  }}>
                    <Star size={14} style={{ color: "var(--torch-accent)", flexShrink: 0 }} />
                    <input
                      value={newFavoriteText}
                      onChange={(e) => setNewFavoriteText(e.target.value)}
                      placeholder="Type a custom prompt..."
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && newFavoriteText.trim()) {
                          addFavorite(newFavoriteText.trim(), "Custom");
                          setNewFavoriteText("");
                          setShowAddFavorite(false);
                        }
                        if (e.key === "Escape") { setShowAddFavorite(false); setNewFavoriteText(""); }
                      }}
                      style={{
                        flex: 1, border: "none", outline: "none", backgroundColor: "transparent",
                        fontFamily: TORCH_FONT, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-normal)",
                        color: c.textPrimary, lineHeight: "var(--line-height-sm)",
                      }}
                    />
                    <button onClick={() => { if (newFavoriteText.trim()) { addFavorite(newFavoriteText.trim(), "Custom"); setNewFavoriteText(""); setShowAddFavorite(false); } }}
                      disabled={!newFavoriteText.trim()} aria-label="Add favorite"
                      className="flex items-center justify-center" style={{
                        width: "24px", height: "24px", border: "none", borderRadius: "var(--radius-darrow-md)",
                        backgroundColor: newFavoriteText.trim() ? "var(--torch-accent)" : "transparent",
                        cursor: newFavoriteText.trim() ? "pointer" : "default", flexShrink: 0,
                      }}>
                      <Check size={12} style={{ color: newFavoriteText.trim() ? "var(--text-white)" : c.textQuaternary }} />
                    </button>
                    <button onClick={() => { setShowAddFavorite(false); setNewFavoriteText(""); }} aria-label="Cancel"
                      className="flex items-center justify-center" style={{
                        width: "24px", height: "24px", border: "none", backgroundColor: "transparent",
                        cursor: "pointer", borderRadius: "var(--radius-darrow-md)", flexShrink: 0,
                      }}>
                      <X size={12} style={{ color: c.textQuaternary }} />
                    </button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setShowAddFavorite(true)} className="flex items-center w-full"
                  style={{
                    gap: "var(--spacing-sm)", padding: "var(--spacing-md) var(--spacing-xl)",
                    border: "none", backgroundColor: "transparent", cursor: "pointer",
                    borderRadius: "var(--radius-darrow-md)", transition: "background-color 0.15s ease",
                    marginBottom: "var(--spacing-lg)",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = c.surfaceHover; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}>
                  <Plus size={14} style={{ color: "var(--torch-accent)" }} />
                  <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-medium)", color: "var(--torch-accent)", lineHeight: "var(--line-height-xs)" }}>
                    Add favorite prompt
                  </span>
                </button>
              )}

              {/* Recently used section — collapsible */}
              {recentPrompts.length > 0 && (
                <div className="flex flex-col w-full" style={{ gap: recentCollapsed ? "0px" : "var(--spacing-md)", marginBottom: "var(--spacing-xl)" }}>
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => setRecentCollapsed((v) => !v)}
                      className="flex items-center"
                      aria-label={recentCollapsed ? "Expand recently used" : "Collapse recently used"}
                      style={{ gap: "var(--spacing-sm)", border: "none", backgroundColor: "transparent", cursor: "pointer", padding: 0 }}>
                      <History size={12} style={{ color: c.textQuaternary }} />
                      <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-semibold)", color: c.textQuaternary, lineHeight: "var(--line-height-tiny)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                        Recently Used ({recentPrompts.length})
                      </span>
                      <ChevronDown size={12} style={{
                        color: c.textQuaternary,
                        transition: "transform 0.2s ease",
                        transform: recentCollapsed ? "rotate(-90deg)" : "rotate(0deg)",
                      }} />
                    </button>
                    <button
                      onClick={clearRecentPrompts}
                      aria-label="Clear history"
                      title="Clear history"
                      className="flex items-center"
                      style={{
                        gap: "var(--spacing-xs)", border: "none", backgroundColor: "transparent",
                        cursor: "pointer", padding: "var(--spacing-xxs) var(--spacing-sm)",
                        borderRadius: "var(--radius-darrow-sm)", transition: "all 0.15s ease",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--bg-error-primary)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}>
                      <Trash2 size={11} style={{ color: "var(--fg-error-primary)" }} />
                      <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-medium)", color: "var(--text-error-primary)", lineHeight: "var(--line-height-tiny)" }}>
                        Clear
                      </span>
                    </button>
                  </div>
                  <AnimatePresence initial={false}>
                    {!recentCollapsed && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        style={{ overflow: "hidden" }}>
                        <div className="flex flex-col" style={{ gap: "var(--spacing-md)", paddingTop: "var(--spacing-md)" }}>
                          {recentPrompts.slice(0, 5).map((rp) => (
                            <RecentPromptCard key={rp.id} prompt={rp} onClick={() => handleSend(rp.text)} c={c}
                              isFavorited={isFavorite(rp.text)}
                              onToggleFavorite={() => {
                                if (isFavorite(rp.text)) {
                                  const fav = favoritePrompts.find((f) => f.text === rp.text);
                                  if (fav) removeFavorite(fav.id);
                                } else {
                                  addFavorite(rp.text, rp.source);
                                }
                              }} />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Contextual page prompts */}
              {pageContext && (
                <div className="flex flex-col w-full" style={{ gap: "var(--spacing-md)" }}>
                  {favoritePrompts.length > 0 && (
                    <div className="flex items-center" style={{ gap: "var(--spacing-sm)" }}>
                      <Sparkles size={12} style={{ color: c.textQuaternary }} />
                      <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-semibold)", color: c.textQuaternary, lineHeight: "var(--line-height-tiny)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                        Suggested
                      </span>
                    </div>
                  )}
                  {pageContext.prompts.map((prompt) => (
                    <PromptCard key={prompt} text={prompt} onClick={() => handleSend(prompt)} c={c}
                      isFavorited={isFavorite(prompt)}
                      onToggleFavorite={() => {
                        if (isFavorite(prompt)) {
                          const fav = favoritePrompts.find((f) => f.text === prompt);
                          if (fav) removeFavorite(fav.id);
                        } else {
                          addFavorite(prompt, pageContext.label);
                        }
                      }} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col" style={{ gap: "var(--spacing-xl)" }}>
              {messages.map((msg) =>
                msg.role === "system" ? (
                  <ContextBanner key={msg.id} message={msg} />
                ) : (
                  <MsgBubble key={msg.id} message={msg} onPin={handlePinMessage} isPinned={pinnedMessages.some((p) => p.content === msg.content)} c={c} />
                )
              )}
              {isTyping && <TypingDots c={c} />}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        {/* Input area — matching Figma chat component */}
        <div className="flex flex-col shrink-0" style={{ backgroundColor: c.chatBg, borderTop: `1px solid ${c.border}` }}>
          {/* Share conversation bar when messages exist */}
          {hasMessages && (
            <div className="flex items-center" style={{ padding: "var(--spacing-lg) var(--spacing-xl) 0", gap: "var(--spacing-lg)" }}>
              <button onClick={handleShareConversation} className="flex items-center" style={{
                gap: "var(--spacing-xs)", padding: "var(--spacing-sm) var(--spacing-lg)",
                borderRadius: "var(--radius-darrow-md)", border: `1px solid ${c.border}`,
                backgroundColor: c.panelBg, cursor: "pointer", transition: "all 0.15s ease",
              }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--torch-accent)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = c.border; }}>
                <Share2 size={14} style={{ color: "var(--torch-accent)" }} />
                <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-medium)", color: c.textSecondary, lineHeight: "var(--line-height-xs)" }}>
                  Share thread
                </span>
              </button>
            </div>
          )}

          <div style={{ padding: "var(--spacing-lg) var(--spacing-xl) var(--spacing-xl)" }}>
            {/* Context badge + input */}
            <div className="flex flex-col" style={{
              border: `1px solid ${c.border}`, borderRadius: "var(--radius-darrow-md)",
              backgroundColor: c.inputBg, overflow: "hidden", transition: "border-color 0.15s ease, box-shadow 0.15s ease",
              boxShadow: "var(--shadow-xs)",
            }}
              onFocus={(e) => { e.currentTarget.style.borderColor = "var(--torch-accent)"; e.currentTarget.style.boxShadow = "var(--torch-focus-shadow)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = c.border; e.currentTarget.style.boxShadow = "var(--shadow-xs)"; }}>
              {/* Context badge */}
              <div className="flex items-center" style={{ padding: "var(--spacing-lg) var(--spacing-lg) var(--spacing-none)", gap: "var(--spacing-md)" }}>
                <div className="flex items-center" style={{
                  gap: "var(--spacing-sm)", padding: "var(--spacing-xs) var(--spacing-md)",
                  borderRadius: "var(--radius-xs)", backgroundColor: c.cardBg,
                  border: `1px solid ${c.cardBorder}`,
                }}>
                  {pageContext ? (
                    <span style={{ color: "var(--torch-accent)", display: "flex" }}>{pageContext.icon}</span>
                  ) : (
                    <Sparkles size={12} style={{ color: c.textQuaternary }} />
                  )}
                  <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-medium)", color: c.textSecondary, lineHeight: "var(--line-height-tiny)", whiteSpace: "nowrap" }}>
                    {pageContext ? pageContext.label : "No context"}
                  </span>
                </div>
              </div>

              <div className="flex items-end" style={{ padding: "var(--spacing-lg) var(--spacing-lg)", gap: "var(--spacing-md)" }}>
                <textarea ref={inputRef} value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={handleKeyDown}
                  placeholder={pageContext ? `Ask about ${pageContext.label.toLowerCase()}...` : "Ask any legal question..."}
                  rows={1}
                  style={{
                    flex: 1, border: "none", outline: "none", resize: "none",
                    fontFamily: TORCH_FONT, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-normal)",
                    color: c.textPrimary, lineHeight: "var(--line-height-sm)", backgroundColor: "transparent",
                    minHeight: "22px", maxHeight: "120px",
                  }}
                />
              </div>

              <div className="flex items-center justify-between" style={{ padding: "0 var(--spacing-lg) var(--spacing-lg)" }}>
                <button aria-label="Add" className="flex items-center justify-center"
                  style={{ width: "24px", height: "24px", border: "none", backgroundColor: "transparent", cursor: "pointer", borderRadius: "var(--radius-darrow-md)", color: "var(--torch-accent)", transition: "all 0.15s ease" }}>
                  <Plus size={16} />
                </button>
                <button onClick={() => handleSend()} disabled={!inputValue.trim()} aria-label="Send" className="flex items-center justify-center"
                  style={{ width: "24px", height: "24px", borderRadius: "var(--radius-darrow-md)", border: "none", backgroundColor: "transparent", cursor: inputValue.trim() ? "pointer" : "default", color: c.fgIcon, transition: "all 0.15s ease" }}>
                  <ArrowUp size={16} style={{ color: inputValue.trim() ? c.fgIcon : c.textQuaternary }} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  /* Overlay */
  if (isOverlay) {
    return (
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={close} aria-hidden
              style={{ position: "fixed", inset: 0, backgroundColor: "var(--overlay-bg)", zIndex: 40 }} />
            <motion.aside initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} transition={{ duration: 0.25, ease: "easeOut" }}
              className="flex flex-col" style={{
                position: "fixed", top: "var(--spacing-md)", left: "var(--spacing-md)", bottom: "var(--spacing-md)",
                width: isSmallScreen ? "calc(100vw - var(--spacing-4xl))" : `${effectiveWidth}px`,
                maxWidth: `${EXPANDED_WIDTH}px`, backgroundColor: c.panelBg,
                borderRadius: "var(--radius-darrow-3xl)", border: `1px solid ${c.border}`,
                boxShadow: "var(--shadow-2xl)", zIndex: 50, overflow: "hidden",
              }}>
              {panelContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    );
  }

  /* Docked */
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside initial={{ width: 0, opacity: 0 }} animate={{ width: PANEL_WIDTH, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.25, ease: "easeInOut" }}
          className="flex flex-col shrink-0" style={{ height: "100%", borderRight: `1px solid ${c.border}`, backgroundColor: c.panelBg, overflow: "hidden", position: "relative", zIndex: 10 }}>
          {panelContent}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

/* ================================================================== */
/*  Sub-components                                                     */
/* ================================================================== */

type C = ReturnType<typeof useTorchColors>;

/* Small icon button */
function SmallIconButton({ icon, label, onClick, c }: { icon: ReactNode; label: string; onClick: () => void; c: C }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className="flex items-center justify-center"
      style={{ width: "22px", height: "22px", border: "none", backgroundColor: "transparent", cursor: "pointer", borderRadius: "var(--radius-xs)", color: c.fgIcon, transition: "all 0.15s ease" }}
      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = c.surfaceHover; e.currentTarget.style.color = c.fgIconHover; }}
      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = c.fgIcon; }}>
      {icon}
    </button>
  );
}

/* Copy all */
function CopyAllButton({ pinnedMessages, c }: { pinnedMessages: PinnedMessage[]; c: C }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = useCallback(async () => {
    const text = generateExportText(pinnedMessages);
    try { await navigator.clipboard.writeText(text); } catch { /* fallback */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [pinnedMessages]);
  return (
    <button onClick={handleCopy} aria-label={copied ? "Copied" : "Copy all"} title={copied ? "Copied!" : "Copy all"} className="flex items-center justify-center"
      style={{ width: "22px", height: "22px", border: "none", backgroundColor: copied ? "var(--status-success-bg)" : "transparent", cursor: "pointer", borderRadius: "var(--radius-xs)", color: copied ? "var(--status-success-text)" : c.fgIcon, transition: "all 0.15s ease" }}
      onMouseEnter={(e) => { if (!copied) { e.currentTarget.style.backgroundColor = c.surfaceHover; } }}
      onMouseLeave={(e) => { if (!copied) e.currentTarget.style.backgroundColor = "transparent"; }}>
      {copied ? <Check size={13} /> : <Copy size={13} />}
    </button>
  );
}

/* Copy favorites button */
function CopyFavoritesButton({ favorites, c }: { favorites: FavoritePrompt[]; c: C }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = useCallback(async () => {
    const text = generateFavoritesExportText(favorites);
    try { await navigator.clipboard.writeText(text); } catch { /* fallback */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [favorites]);
  return (
    <button onClick={handleCopy} aria-label={copied ? "Copied" : "Copy all"} title={copied ? "Copied!" : "Copy all"} className="flex items-center justify-center"
      style={{ width: "22px", height: "22px", border: "none", backgroundColor: copied ? "var(--status-success-bg)" : "transparent", cursor: "pointer", borderRadius: "var(--radius-xs)", color: copied ? "var(--status-success-text)" : c.fgIcon, transition: "all 0.15s ease" }}
      onMouseEnter={(e) => { if (!copied) { e.currentTarget.style.backgroundColor = c.surfaceHover; } }}
      onMouseLeave={(e) => { if (!copied) e.currentTarget.style.backgroundColor = "transparent"; }}>
      {copied ? <Check size={13} /> : <Copy size={13} />}
    </button>
  );
}

/* Draggable pin card */
function DraggablePinCard({ pin, index, onRemove, onReorder, c }: { pin: PinnedMessage; index: number; onRemove: (id: string) => void; onReorder: (f: number, t: number) => void; c: C }) {
  const ref = useRef<HTMLDivElement>(null);
  const [{ isDragging }, drag, preview] = useDrag({ type: PINNED_DND_TYPE, item: () => ({ index }), collect: (m) => ({ isDragging: m.isDragging() }) });
  const [{ isOver }, drop] = useDrop({
    accept: PINNED_DND_TYPE,
    hover: (item: { index: number }) => { if (item.index !== index) { onReorder(item.index, index); item.index = index; } },
    collect: (m) => ({ isOver: m.isOver() }),
  });
  preview(drop(ref));

  return (
    <div ref={ref} className="flex" style={{ opacity: isDragging ? 0.4 : 1, gap: "var(--spacing-sm)", transition: "opacity 0.15s ease", borderRadius: "var(--radius-darrow-xl)", outline: isOver ? "2px solid var(--torch-accent)" : "none" }}>
      <div ref={(n) => { drag(n); }} className="flex items-start justify-center shrink-0" style={{ paddingTop: "var(--spacing-lg)", cursor: "grab", color: c.textQuaternary, width: "16px" }}>
        <GripVertical size={12} />
      </div>
      <div className="flex flex-col flex-1" style={{ padding: "var(--spacing-lg)", borderRadius: "var(--radius-darrow-xl)", backgroundColor: c.cardBg, border: `1px solid ${c.cardBorder}`, minWidth: 0 }}>
        <div className="flex items-center justify-between" style={{ marginBottom: "var(--spacing-sm)" }}>
          <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-medium)", color: "var(--torch-accent)", lineHeight: "var(--line-height-tiny)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            {pin.pageLabel}
          </span>
          <button onClick={() => onRemove(pin.id)} aria-label="Remove" className="flex items-center justify-center"
            style={{ width: "18px", height: "18px", border: "none", backgroundColor: "transparent", cursor: "pointer", borderRadius: "var(--radius-xs)", color: c.textQuaternary, transition: "color 0.15s ease" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--fg-error-primary)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = c.textQuaternary)}>
            <X size={12} />
          </button>
        </div>
        <p style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-normal)", color: c.textSecondary, lineHeight: "var(--line-height-xs)", margin: 0, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {pin.content}
        </p>
      </div>
    </div>
  );
}

/* Draggable favorite card with inline editing */
function DraggableFavoriteCard({ fav, index, onRemove, onReorder, onUpdate, c }: { fav: FavoritePrompt; index: number; onRemove: (id: string) => void; onReorder: (f: number, t: number) => void; onUpdate: (id: string, newText: string) => void; c: C }) {
  const ref = useRef<HTMLDivElement>(null);
  const [{ isDragging }, drag, preview] = useDrag({ type: FAVORITE_DND_TYPE, item: () => ({ index }), collect: (m) => ({ isDragging: m.isDragging() }) });
  const [{ isOver }, drop] = useDrop({
    accept: FAVORITE_DND_TYPE,
    hover: (item: { index: number }) => { if (item.index !== index) { onReorder(item.index, index); item.index = index; } },
    collect: (m) => ({ isOver: m.isOver() }),
  });
  preview(drop(ref));

  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(fav.text);
  const [hovered, setHovered] = useState(false);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && editInputRef.current) editInputRef.current.focus();
  }, [isEditing]);

  const handleSaveEdit = () => {
    const trimmed = editText.trim();
    if (trimmed && trimmed !== fav.text) {
      onUpdate(fav.id, trimmed);
    }
    setIsEditing(false);
  };

  return (
    <div ref={ref} className="flex" style={{ opacity: isDragging ? 0.4 : 1, gap: "var(--spacing-sm)", transition: "opacity 0.15s ease", borderRadius: "var(--radius-darrow-xl)", outline: isOver ? "2px solid var(--torch-accent)" : "none" }}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div ref={(n) => { drag(n); }} className="flex items-start justify-center shrink-0" style={{ paddingTop: "var(--spacing-lg)", cursor: "grab", color: c.textQuaternary, width: "16px" }}>
        <GripVertical size={12} />
      </div>
      <div className="flex flex-col flex-1" style={{ padding: "var(--spacing-lg)", borderRadius: "var(--radius-darrow-xl)", backgroundColor: isEditing ? c.panelBg : c.cardBg, border: `1px solid ${isEditing ? "var(--torch-accent)" : c.cardBorder}`, minWidth: 0, transition: "all 0.15s ease" }}>
        <div className="flex items-center justify-between" style={{ marginBottom: "var(--spacing-sm)" }}>
          <div className="flex items-center" style={{ gap: "var(--spacing-sm)", minWidth: 0 }}>
            <Star size={10} style={{ color: "var(--torch-accent)", flexShrink: 0 }} fill="var(--torch-accent)" />
            <span style={{
              fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-medium)",
              color: c.textQuaternary, lineHeight: "var(--line-height-tiny)",
              padding: "0 var(--spacing-xs)",
              borderRadius: "var(--radius-xs)",
              backgroundColor: c.surface,
              border: `1px solid ${c.borderSubtle}`,
              whiteSpace: "nowrap",
            }}>
              {fav.source}
            </span>
            {fav.edited && (
              <span className="flex items-center" style={{
                gap: "var(--spacing-xxs)",
                fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-normal)",
                color: c.textQuaternary, lineHeight: "var(--line-height-tiny)",
                fontStyle: "italic",
                whiteSpace: "nowrap",
                opacity: 0.7,
              }}>
                <Pencil size={8} style={{ color: c.textQuaternary }} />
                edited
              </span>
            )}
          </div>
          <div className="flex items-center" style={{ gap: "var(--spacing-xxs)" }}>
            {!isEditing && hovered && (
              <button onClick={() => { setEditText(fav.text); setIsEditing(true); }} aria-label="Edit favorite" className="flex items-center justify-center"
                style={{ width: "18px", height: "18px", border: "none", backgroundColor: "transparent", cursor: "pointer", borderRadius: "var(--radius-xs)", color: c.textQuaternary, transition: "color 0.15s ease" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--torch-accent)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = c.textQuaternary)}>
                <Pencil size={11} />
              </button>
            )}
            {isEditing ? (
              <>
                <button onClick={handleSaveEdit} aria-label="Save edit" className="flex items-center justify-center"
                  style={{ width: "18px", height: "18px", border: "none", backgroundColor: editText.trim() ? "var(--torch-accent)" : "transparent", cursor: editText.trim() ? "pointer" : "default", borderRadius: "var(--radius-xs)", transition: "all 0.15s ease" }}>
                  <Check size={11} style={{ color: editText.trim() ? "var(--text-white)" : c.textQuaternary }} />
                </button>
                <button onClick={() => { setIsEditing(false); setEditText(fav.text); }} aria-label="Cancel edit" className="flex items-center justify-center"
                  style={{ width: "18px", height: "18px", border: "none", backgroundColor: "transparent", cursor: "pointer", borderRadius: "var(--radius-xs)", color: c.textQuaternary, transition: "color 0.15s ease" }}>
                  <X size={11} />
                </button>
              </>
            ) : (
              <button onClick={() => onRemove(fav.id)} aria-label="Remove favorite" className="flex items-center justify-center"
                style={{ width: "18px", height: "18px", border: "none", backgroundColor: "transparent", cursor: "pointer", borderRadius: "var(--radius-xs)", color: c.textQuaternary, transition: "color 0.15s ease" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--fg-error-primary)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = c.textQuaternary)}>
                <X size={12} />
              </button>
            )}
          </div>
        </div>
        {isEditing ? (
          <input
            ref={editInputRef}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveEdit();
              if (e.key === "Escape") { setIsEditing(false); setEditText(fav.text); }
            }}
            style={{
              border: "none", outline: "none", backgroundColor: "transparent",
              fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-normal)",
              color: c.textPrimary, lineHeight: "var(--line-height-xs)", width: "100%",
              padding: 0, margin: 0,
            }}
          />
        ) : (
          <p style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-normal)", color: c.textSecondary, lineHeight: "var(--line-height-xs)", margin: 0, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {fav.text}
          </p>
        )}
      </div>
    </div>
  );
}

/* Toolbar button */
function TbBtn({ icon, label, onClick, active, badge, c }: { icon: ReactNode; label: string; onClick: () => void; active?: boolean; badge?: number; c: C }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className="flex items-center justify-center"
      style={{ width: "36px", height: "36px", border: "none", backgroundColor: active ? "var(--bg-brand-primary)" : "transparent", cursor: "pointer", borderRadius: "var(--radius-darrow-md)", color: active ? "var(--torch-accent)" : c.fgIcon, transition: "all 0.15s ease", position: "relative" }}
      onMouseEnter={(e) => { if (!active) { e.currentTarget.style.backgroundColor = c.surfaceHover; } }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.backgroundColor = "transparent"; }}>
      {icon}
      {badge !== undefined && badge > 0 && (
        <span className="flex items-center justify-center" style={{
          position: "absolute", top: "2px", right: "2px", minWidth: "14px", height: "14px",
          borderRadius: "var(--radius-full)", backgroundColor: "var(--torch-accent)",
          fontFamily: TORCH_FONT, fontSize: "9px", fontWeight: "var(--font-weight-semibold)",
          color: "var(--text-white)", lineHeight: "1", padding: "0 var(--spacing-xxs)",
        }}>
          {badge}
        </span>
      )}
    </button>
  );
}

/* Menu button */
function MBtn({ icon, label, onClick, destructive, disabled, c }: { icon: ReactNode; label: string; onClick: () => void; destructive?: boolean; disabled?: boolean; c: C }) {
  return (
    <button onClick={disabled ? undefined : onClick} disabled={disabled} className="flex items-center w-full"
      style={{ gap: "var(--spacing-md)", padding: "var(--spacing-lg) var(--spacing-xl)", border: "none", backgroundColor: "transparent", cursor: disabled ? "default" : "pointer", textAlign: "left", transition: "background-color 0.15s ease", opacity: disabled ? 0.5 : 1 }}
      onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.backgroundColor = destructive ? "var(--bg-error-primary)" : c.surfaceHover; }}
      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}>
      <span style={{ display: "flex", flexShrink: 0 }}>{icon}</span>
      <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-normal)", color: destructive ? "var(--text-error-primary)" : c.textSecondary, lineHeight: "var(--line-height-sm)" }}>
        {label}
      </span>
    </button>
  );
}

/* Prompt card — matching Figma quick action cards */
function PromptCard({ text, onClick, c, isFavorited, onToggleFavorite, source }: { text: string; onClick: () => void; c: C; isFavorited?: boolean; onToggleFavorite?: () => void; source?: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.15 }}
      className="flex flex-col w-full"
      style={{
        borderRadius: "var(--radius-darrow-xl)",
        border: `1px solid ${c.cardBorder}`, backgroundColor: c.cardBg,
        transition: "all 0.15s ease", overflow: "hidden",
      }}
      onMouseEnter={(e) => { setHovered(true); e.currentTarget.style.borderColor = "var(--torch-accent)"; e.currentTarget.style.backgroundColor = "var(--bg-brand-primary)"; }}
      onMouseLeave={(e) => { setHovered(false); e.currentTarget.style.borderColor = c.cardBorder; e.currentTarget.style.backgroundColor = c.cardBg; }}>
      <div className="flex items-center w-full">
        <button onClick={onClick} className="flex items-center flex-1"
          style={{ gap: "var(--spacing-lg)", padding: "var(--spacing-lg) var(--spacing-xl)", border: "none", backgroundColor: "transparent", cursor: "pointer", textAlign: "left", minWidth: 0 }}>
          <Sparkles size={16} style={{ color: "var(--torch-accent)", flexShrink: 0 }} />
          <div className="flex flex-col flex-1" style={{ gap: "var(--spacing-xxs)", minWidth: 0 }}>
            <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-normal)", color: c.textSecondary, lineHeight: "var(--line-height-sm)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {text}
            </span>
            {source && (
              <span className="flex items-center" style={{ gap: "var(--spacing-xxs)" }}>
                <span style={{
                  fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-medium)",
                  color: c.textQuaternary, lineHeight: "var(--line-height-tiny)",
                  padding: "0 var(--spacing-xs)",
                  borderRadius: "var(--radius-xs)",
                  backgroundColor: c.surface,
                  border: `1px solid ${c.borderSubtle}`,
                  whiteSpace: "nowrap",
                }}>
                  {source}
                </span>
              </span>
            )}
          </div>
        </button>
        {onToggleFavorite && (hovered || isFavorited) && (
          <button onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }} aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
            className="flex items-center justify-center shrink-0"
            style={{ width: "32px", height: "32px", border: "none", backgroundColor: "transparent", cursor: "pointer", borderRadius: "var(--radius-darrow-md)", marginRight: "var(--spacing-sm)", transition: "all 0.15s ease" }}>
            <Star size={14} style={{ color: "var(--torch-accent)", transition: "all 0.15s ease" }} fill={isFavorited ? "var(--torch-accent)" : "none"} />
          </button>
        )}
      </div>
    </motion.div>
  );
}

/* Context change banner */
function ContextBanner({ message }: { message: ChatMessage }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.2 }}
      className="flex items-center justify-center" style={{ padding: "var(--spacing-md) var(--spacing-xl)" }}>
      <div className="flex items-center" style={{ gap: "var(--spacing-sm)", padding: "var(--spacing-sm) var(--spacing-lg)", borderRadius: "var(--radius-full)", backgroundColor: "var(--status-info-bg)", border: "1px solid var(--status-info-border)" }}>
        <ArrowRightLeft size={12} style={{ color: "var(--status-info-text)", flexShrink: 0 }} />
        <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-medium)", color: "var(--status-info-text)", lineHeight: "var(--line-height-xs)", whiteSpace: "nowrap" }}>
          {message.content}
        </span>
      </div>
    </motion.div>
  );
}

/* Message bubble */
function MsgBubble({ message, onPin, isPinned, c }: { message: ChatMessage; onPin: (s: string) => void; isPinned: boolean; c: C }) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);
  const [justPinned, setJustPinned] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleCopy = useCallback(async () => {
    try { await navigator.clipboard.writeText(message.content); } catch { /* */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [message.content]);

  const handlePin = useCallback(() => {
    onPin(message.content);
    setJustPinned(true);
    setTimeout(() => setJustPinned(false), 2000);
  }, [message.content, onPin]);

  const timestampStr = formatTimestamp(message.timestamp);

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
      className="flex flex-col" style={{ alignItems: isUser ? "flex-end" : "flex-start" }}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      {!isUser && (
        <div className="flex items-center" style={{ gap: "var(--spacing-sm)", marginBottom: "var(--spacing-sm)" }}>
          <TorchLogomark size={18} />
          <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-medium)", color: c.textQuaternary, lineHeight: "var(--line-height-xs)" }}>Torch</span>
          <AnimatePresence>
            {hovered && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}
                className="flex items-center" style={{ gap: "var(--spacing-xxs)" }}>
                <Clock size={10} style={{ color: c.textQuaternary }} />
                <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-normal)", color: c.textQuaternary, lineHeight: "var(--line-height-tiny)" }}>
                  {timestampStr}
                </span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      )}
      <div className="flex flex-col" style={{ alignItems: isUser ? "flex-end" : "flex-start", maxWidth: "88%" }}>
        <div style={{
          padding: "var(--spacing-lg) var(--spacing-xl)",
          borderRadius: isUser
            ? "var(--radius-darrow-xl) var(--radius-darrow-xl) var(--radius-xs) var(--radius-darrow-xl)"
            : "var(--radius-darrow-xl) var(--radius-darrow-xl) var(--radius-darrow-xl) var(--radius-xs)",
          backgroundColor: isUser ? c.bubbleUser : c.bubbleAi,
          color: isUser ? "var(--text-white)" : c.textPrimary,
        }}>
          <p style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-normal)", lineHeight: "var(--line-height-sm)", margin: 0 }}>
            {message.content}
          </p>
        </div>
        {/* User message timestamp on hover */}
        {isUser && (
          <AnimatePresence>
            {hovered && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}
                className="flex items-center" style={{ gap: "var(--spacing-xxs)", marginTop: "var(--spacing-xs)" }}>
                <Clock size={10} style={{ color: c.textQuaternary }} />
                <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-normal)", color: c.textQuaternary, lineHeight: "var(--line-height-tiny)" }}>
                  {timestampStr}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
      {!isUser && (
        <AnimatePresence>
          {(hovered || copied || justPinned) && (
            <motion.div initial={{ opacity: 0, y: -2 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -2 }} transition={{ duration: 0.12 }}
              className="flex items-center" style={{ marginTop: "var(--spacing-xs)", marginLeft: "var(--spacing-xxs)", gap: "var(--spacing-xxs)" }}>
              <AChip icon={copied ? <Check size={12} style={{ color: "var(--status-success-text)" }} /> : <Copy size={12} style={{ color: c.textQuaternary }} />}
                label={copied ? "Copied" : "Copy"} active={copied} activeColor="var(--status-success-text)" activeBg="var(--status-success-bg)"
                onClick={handleCopy} ariaLabel={copied ? "Copied" : "Copy"} c={c} />
              <AChip icon={isPinned || justPinned ? <Bookmark size={12} style={{ color: "var(--torch-accent)" }} fill="var(--torch-accent)" /> : <Bookmark size={12} style={{ color: c.textQuaternary }} />}
                label={isPinned || justPinned ? "Saved" : "Save"} active={isPinned || justPinned} activeColor="var(--torch-accent)" activeBg="var(--torch-accent-muted)"
                onClick={handlePin} ariaLabel={isPinned ? "Saved" : "Save"} disabled={isPinned} c={c} />
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </motion.div>
  );
}

/* Action chip */
function AChip({ icon, label, active, activeColor, activeBg, onClick, ariaLabel, disabled, c }: {
  icon: ReactNode; label: string; active: boolean; activeColor: string; activeBg: string;
  onClick: () => void; ariaLabel: string; disabled?: boolean; c: C;
}) {
  return (
    <button onClick={disabled ? undefined : onClick} aria-label={ariaLabel} title={ariaLabel} disabled={disabled}
      className="flex items-center" style={{ gap: "var(--spacing-xs)", padding: "var(--spacing-xxs) var(--spacing-md)", border: "none", borderRadius: "var(--radius-darrow-sm)", backgroundColor: active ? activeBg : "transparent", cursor: disabled ? "default" : "pointer", transition: "all 0.15s ease" }}
      onMouseEnter={(e) => { if (!active && !disabled) e.currentTarget.style.backgroundColor = c.surfaceHover; }}
      onMouseLeave={(e) => { if (!active && !disabled) e.currentTarget.style.backgroundColor = "transparent"; }}>
      {icon}
      <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-medium)", color: active ? activeColor : c.textQuaternary, lineHeight: "var(--line-height-tiny)" }}>
        {label}
      </span>
    </button>
  );
}

/* Typing dots */
function TypingDots({ c }: { c: C }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-start">
      <div className="flex items-center" style={{ gap: "var(--spacing-sm)", marginBottom: "var(--spacing-sm)" }}>
        <TorchLogomark size={18} />
        <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-medium)", color: c.textQuaternary, lineHeight: "var(--line-height-xs)" }}>Torch</span>
      </div>
      <div className="flex items-center" style={{ padding: "var(--spacing-lg) var(--spacing-xl)", borderRadius: "var(--radius-darrow-xl) var(--radius-darrow-xl) var(--radius-darrow-xl) var(--radius-xs)", backgroundColor: c.bubbleAi, gap: "var(--spacing-sm)" }}>
        {[0, 1, 2].map((i) => (
          <motion.span key={i} style={{ width: "6px", height: "6px", borderRadius: "var(--radius-full)", backgroundColor: c.textQuaternary, display: "block" }}
            animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2, ease: "easeInOut" }} />
        ))}
      </div>
    </motion.div>
  );
}

/* Recent prompt card */
function RecentPromptCard({ prompt, onClick, c, isFavorited, onToggleFavorite }: { prompt: RecentPrompt; onClick: () => void; c: C; isFavorited: boolean; onToggleFavorite: () => void }) {
  const [hovered, setHovered] = useState(false);
  const timeAgo = formatTimestamp(new Date(prompt.usedAt));
  return (
    <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.15 }}
      className="flex flex-col w-full"
      style={{
        borderRadius: "var(--radius-darrow-xl)",
        border: `1px solid ${c.cardBorder}`, backgroundColor: c.cardBg,
        transition: "all 0.15s ease", overflow: "hidden",
      }}
      onMouseEnter={(e) => { setHovered(true); e.currentTarget.style.borderColor = "var(--torch-accent)"; e.currentTarget.style.backgroundColor = "var(--bg-brand-primary)"; }}
      onMouseLeave={(e) => { setHovered(false); e.currentTarget.style.borderColor = c.cardBorder; e.currentTarget.style.backgroundColor = c.cardBg; }}>
      <div className="flex items-center w-full">
        <button onClick={onClick} className="flex items-center flex-1"
          style={{ gap: "var(--spacing-lg)", padding: "var(--spacing-lg) var(--spacing-xl)", border: "none", backgroundColor: "transparent", cursor: "pointer", textAlign: "left", minWidth: 0 }}>
          <History size={14} style={{ color: c.textQuaternary, flexShrink: 0 }} />
          <div className="flex flex-col flex-1" style={{ gap: "var(--spacing-xxs)", minWidth: 0 }}>
            <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-normal)", color: c.textSecondary, lineHeight: "var(--line-height-sm)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {prompt.text}
            </span>
            <div className="flex items-center" style={{ gap: "var(--spacing-sm)" }}>
              <span style={{
                fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-medium)",
                color: c.textQuaternary, lineHeight: "var(--line-height-tiny)",
                padding: "0 var(--spacing-xs)",
                borderRadius: "var(--radius-xs)",
                backgroundColor: c.surface,
                border: `1px solid ${c.borderSubtle}`,
                whiteSpace: "nowrap",
              }}>
                {prompt.source}
              </span>
              <span className="flex items-center" style={{ gap: "var(--spacing-xxs)" }}>
                <Clock size={9} style={{ color: c.textQuaternary }} />
                <span style={{ fontFamily: TORCH_FONT, fontSize: "var(--text-tiny)", fontWeight: "var(--font-weight-normal)", color: c.textQuaternary, lineHeight: "var(--line-height-tiny)" }}>
                  {timeAgo}
                </span>
              </span>
            </div>
          </div>
        </button>
        {(hovered || isFavorited) && (
          <button onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }} aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
            className="flex items-center justify-center shrink-0"
            style={{ width: "32px", height: "32px", border: "none", backgroundColor: "transparent", cursor: "pointer", borderRadius: "var(--radius-darrow-md)", marginRight: "var(--spacing-sm)", transition: "all 0.15s ease" }}>
            <Star size={14} style={{ color: "var(--torch-accent)", transition: "all 0.15s ease" }} fill={isFavorited ? "var(--torch-accent)" : "none"} />
          </button>
        )}
      </div>
    </motion.div>
  );
}

/* ================================================================== */
/*  FAB                                                                */
/* ================================================================== */

export function TorchToggle() {
  const { isOpen, open, hasUnread } = useTorch();
  if (isOpen) return null;
  return (
    <motion.button initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.2 }}
      onClick={open} aria-label="Open Torch" className="flex items-center justify-center"
      style={{ position: "fixed", bottom: "var(--spacing-3xl)", left: "var(--spacing-3xl)", width: "48px", height: "48px", borderRadius: "var(--radius-full)", backgroundColor: "var(--torch-bg)", border: "none", cursor: "pointer", boxShadow: "var(--shadow-lg)", zIndex: 50, transition: "transform 0.15s ease, box-shadow 0.15s ease" }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.05)"; e.currentTarget.style.boxShadow = "var(--shadow-2xl)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "var(--shadow-lg)"; }}>
      <TorchLogomark size={28} />
      {hasUnread && (
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 25 }}
          style={{ position: "absolute", top: "2px", right: "2px", width: "12px", height: "12px", borderRadius: "var(--radius-full)", backgroundColor: "var(--torch-unread-dot)", border: "2px solid var(--torch-bg)", boxShadow: "0 0 6px var(--torch-accent-muted)" }} />
      )}
    </motion.button>
  );
}
