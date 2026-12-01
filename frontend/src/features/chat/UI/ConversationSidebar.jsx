import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  LogOut,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Pin,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { createPortal } from "react-dom";
import ThemeToggle from "../../theme/UI/ThemeToggle.jsx";
import MantyraLogo from "../../../components/MantyraLogo.jsx";

const STORAGE_KEY = "downbot:sidebar-collapsed";
const WIDTH_KEY = "downbot:sidebar-width";
const COLLAPSED_WIDTH = 76;
const DEFAULT_WIDTH = 286;
const MAX_WIDTH = 480;
const MAX_PINNED_CONVERSATIONS = 5;
const COMPACT_WIDTH = 190;
const NARROW_WIDTH = 260;
const KEY_STEP = 16;

function clampWidth(value, min = COLLAPSED_WIDTH) {
  return Math.min(MAX_WIDTH, Math.max(min, value));
}

function readWidth() {
  if (typeof window === "undefined") return DEFAULT_WIDTH;
  try {
    const stored = Number.parseInt(window.localStorage.getItem(WIDTH_KEY) ?? "", 10);
    return Number.isFinite(stored) ? clampWidth(stored, COMPACT_WIDTH) : DEFAULT_WIDTH;
  } catch {
    return DEFAULT_WIDTH;
  }
}

function shortcutLabel() {
  if (typeof navigator === "undefined") return "Ctrl K";
  return /Mac|iPhone|iPad/i.test(navigator.userAgent) ? "⌘ K" : "Ctrl K";
}

function initials(name = "") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function readCollapsed() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function ConversationEntry({
  conversation,
  compact = false,
  active,
  canDelete,
  canPin,
  onOpen,
  onPin,
  onRename,
  onDelete,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuAbove, setMenuAbove] = useState(false);
  const [pinLimitTooltip, setPinLimitTooltip] = useState(false);
  const menuRef = useRef(null);
  const title = conversation.title || "New conversation";

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!pinLimitTooltip) return undefined;
    const timeout = window.setTimeout(() => setPinLimitTooltip(false), 2800);
    return () => window.clearTimeout(timeout);
  }, [pinLimitTooltip]);

  const rowClassName = compact
    ? `block w-full truncate rounded-xl px-3 py-2.5 pr-9 text-left text-[13px] transition ${active ? "bg-emerald-100/80 text-emerald-950 dark:bg-[#242023] dark:text-[#F5EDE8]" : "text-slate-700 hover:bg-[#F3EDE1] dark:text-slate-200 dark:hover:bg-[#242023]/70"}`
    : `relative flex min-h-[40px] w-full items-center gap-2.5 overflow-hidden rounded-xl px-3 pr-9 text-left transition hover:bg-[#EDE3CD]/60 hover:text-emerald-900 dark:hover:bg-[#242023] dark:hover:text-emerald-200 ${active ? "bg-[#FBF8F1] text-emerald-950 shadow-sm ring-1 ring-emerald-900/10 before:absolute before:inset-y-2.5 before:left-0 before:w-[3px] before:rounded-full before:bg-emerald-600 dark:bg-[#242023] dark:text-[#F5EDE8] dark:ring-emerald-300/15 dark:before:bg-emerald-300" : "text-slate-500 dark:text-slate-400"}`;
  const menuItemClass = "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-700 transition hover:bg-[#F3EDE1] dark:text-slate-200 dark:hover:bg-[#201B1E]";

  return (
    <div className={`group relative ${menuOpen ? "z-20" : ""}`} ref={menuRef}>
      <button
        aria-current={active ? "page" : undefined}
        className={rowClassName}
        onClick={() => onOpen(conversation)}
        type="button"
      >
        {!compact && <MessageSquare aria-hidden="true" className="shrink-0" size={16} />}
        <span className="min-w-0 flex-1 truncate text-xs">{title}</span>
        {conversation.pinned && (
          <Pin aria-label="Pinned" className="shrink-0 text-emerald-700 dark:text-emerald-300" size={13} />
        )}
      </button>
      <button
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label={`Actions for ${title}`}
        className="absolute right-1 top-1/2 z-10 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-slate-500 opacity-70 transition hover:bg-[#E7DCC5] hover:text-slate-900 group-hover:opacity-100 focus-visible:opacity-100 dark:text-slate-300 dark:hover:bg-[#40343A] dark:hover:text-[#F5EDE8]"
        onClick={() => {
          const row = menuRef.current?.getBoundingClientRect();
          setMenuAbove(Boolean(row && window.innerHeight - row.bottom < 150));
          setPinLimitTooltip(false);
          setMenuOpen((open) => !open);
        }}
        type="button"
      >
        <MoreHorizontal aria-hidden="true" size={16} />
      </button>
      {menuOpen && (
        <div
          className={`absolute right-1 z-50 min-w-[176px] rounded-xl border border-[#DDD1BA] bg-[#FBF8F1] p-1 shadow-xl dark:border-[#40343A] dark:bg-[#242023] ${menuAbove ? "bottom-full mb-1" : "top-full mt-1"}`}
          role="menu"
        >
          <button
            className={menuItemClass}
            onClick={() => {
              setMenuOpen(false);
              if (!conversation.pinned && !canPin) {
                setPinLimitTooltip(true);
                return;
              }
              setPinLimitTooltip(false);
              onPin(conversation);
            }}
            role="menuitem"
            type="button"
          >
            <Pin aria-hidden="true" size={15} />
            {conversation.pinned ? "Unpin conversation" : "Pin conversation"}
          </button>
          <button
            className={menuItemClass}
            onClick={() => {
              setMenuOpen(false);
              onRename(conversation);
            }}
            role="menuitem"
            type="button"
          >
            <Pencil aria-hidden="true" size={15} />
            Rename
          </button>
          <button
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-red-700 transition hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950"
            disabled={!canDelete}
            onClick={() => {
              setMenuOpen(false);
              onDelete(conversation);
            }}
            role="menuitem"
            title={!canDelete ? "Stop the response before deleting this conversation" : undefined}
            type="button"
          >
            <Trash2 aria-hidden="true" size={15} />
            Delete
          </button>
        </div>
      )}
      {pinLimitTooltip && (
        <div
          aria-live="polite"
          className={`pointer-events-none absolute right-1 z-50 max-w-[220px] rounded-lg border border-[#DDD1BA] bg-[#FBF8F1] px-3 py-2 text-[11px] text-slate-700 shadow-lg dark:border-[#40343A] dark:bg-[#201B1E] dark:text-slate-200 ${menuAbove ? "bottom-full mb-1" : "top-full mt-1"}`}
          role="status"
        >
          You can only pin 5 conversations.
        </div>
      )}
    </div>
  );
}

function getActionErrorMessage(error) {
  if (typeof error === "string") return error;
  return error?.message ?? "The conversation action could not be completed.";
}

export default function ConversationSidebar({
  conversations,
  conversationsStatus,
  onNewConversation,
  onOpenConversation,
  onDeleteConversation,
  onRenameConversation,
  onSetConversationPinned,
  onCloseSidebar,
  onSignOut,
  signOutError,
  signOutSubmitting,
  selectedConversationId,
  sending,
  sendingConversationId,
  sidebarOpen,
  user,
}) {
  const [query, setQuery] = useState("");
  const [newShortcut] = useState(shortcutLabel);
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [width, setWidth] = useState(readWidth);
  const [resizing, setResizing] = useState(false);
  const [recentsOpen, setRecentsOpen] = useState(false);
  const [recentsPosition, setRecentsPosition] = useState({ top: 0, maxHeight: 440 });
  const [hasMoreBelow, setHasMoreBelow] = useState(false);
  const [hasScrolledDown, setHasScrolledDown] = useState(false);
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionError, setActionError] = useState("");
  const [renameSubmitting, setRenameSubmitting] = useState(false);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const asideRef = useRef(null);
  const conversationListRef = useRef(null);
  const conversationContentRef = useRef(null);
  const searchInputRef = useRef(null);
  const recentsButtonRef = useRef(null);
  const recentsPanelRef = useRef(null);
  const renameInputRef = useRef(null);
  const restWidthRef = useRef(width);

  const currentWidth = collapsed ? COLLAPSED_WIDTH : width;
  const compact = currentWidth < COMPACT_WIDTH;
  const narrow = !compact && currentWidth < NARROW_WIDTH;

  const orderedConversations = useMemo(
    () => [...conversations].sort(
      (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)),
    ),
    [conversations],
  );
  const visibleConversations = useMemo(
    () => orderedConversations.filter((conversation) =>
      (conversation.title ?? "New conversation").toLowerCase().includes(query.toLowerCase()),
    ),
    [orderedConversations, query],
  );
  const pinnedConversations = visibleConversations.filter((conversation) => conversation.pinned);
  const unpinnedConversations = visibleConversations.filter((conversation) => !conversation.pinned);
  const canPinConversation = conversations.filter((conversation) => conversation.pinned).length
    < MAX_PINNED_CONVERSATIONS;

  useEffect(() => {
    if (renameTarget) {
      renameInputRef.current?.focus();
      renameInputRef.current?.select();
    }
  }, [renameTarget]);

  const beginRename = (conversation) => {
    setActionError("");
    setRenameTarget(conversation);
    setRenameTitle(conversation.title ?? "New conversation");
  };

  const togglePin = async (conversation) => {
    setActionError("");
    try {
      await onSetConversationPinned(
        conversation._id ?? conversation.id,
        !conversation.pinned,
      );
    } catch (error) {
      setActionError(getActionErrorMessage(error));
    }
  };

  const saveRename = async (event) => {
    event.preventDefault();
    const title = renameTitle.trim();
    if (!title) {
      setActionError("Conversation name cannot be empty.");
      renameInputRef.current?.focus();
      return;
    }
    if (title.length > 100) {
      setActionError("Conversation name must be 100 characters or fewer.");
      return;
    }

    setActionError("");
    setRenameSubmitting(true);
    try {
      await onRenameConversation(renameTarget._id ?? renameTarget.id, title);
      setRenameTarget(null);
    } catch (error) {
      setActionError(getActionErrorMessage(error));
    } finally {
      setRenameSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setActionError("");
    setDeleteSubmitting(true);
    try {
      await onDeleteConversation(deleteTarget._id ?? deleteTarget.id);
      setDeleteTarget(null);
    } catch (error) {
      setActionError(getActionErrorMessage(error));
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const toggleCollapsed = () => setCollapsed((value) => !value);

  const openSearch = () => {
    setCollapsed(false);
    window.setTimeout(() => searchInputRef.current?.focus(), 320);
  };

  const toggleRecents = () => {
    if (!recentsOpen) {
      const button = recentsButtonRef.current?.getBoundingClientRect();
      const rail = asideRef.current?.getBoundingClientRect();
      if (button && rail) {
        const maxHeight = Math.min(440, window.innerHeight - 24);
        const top = Math.max(12, Math.min(button.top - rail.top, rail.height - maxHeight - 12));
        setRecentsPosition({ top, maxHeight });
      }
    }
    setRecentsOpen((value) => !value);
  };

  const openFromRecents = (conversation) => {
    setRecentsOpen(false);
    onOpenConversation(conversation);
  };

  const startResize = (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setRecentsOpen(false);
    setResizing(true);
  };

  const moveResize = (event) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const left = asideRef.current?.getBoundingClientRect().left ?? 0;
    const next = event.clientX - left;
    if (next <= COLLAPSED_WIDTH) {
      setCollapsed(true);
      return;
    }
    setCollapsed(false);
    setWidth(clampWidth(next));
  };

  const endResize = (event) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (width < COMPACT_WIDTH) {
      setCollapsed(true);
      setWidth(restWidthRef.current);
    }
    setResizing(false);
  };

  const resetWidth = () => {
    setCollapsed(false);
    setWidth(DEFAULT_WIDTH);
  };

  const onHandleKeyDown = (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    if (event.key === "ArrowLeft") {
      if (collapsed) return;
      if (width - KEY_STEP < COMPACT_WIDTH) setCollapsed(true);
      else setWidth(width - KEY_STEP);
      return;
    }
    if (collapsed) setCollapsed(false);
    else setWidth(clampWidth(width + KEY_STEP, COMPACT_WIDTH));
  };

  useEffect(() => {
    if (width >= COMPACT_WIDTH) restWidthRef.current = width;
  }, [width]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, collapsed ? "1" : "0");
    } catch {
      return;
    }
  }, [collapsed]);

  useEffect(() => {
    if (!compact) setRecentsOpen(false);
  }, [compact]);

  useEffect(() => {
    if (resizing) return;
    try {
      window.localStorage.setItem(WIDTH_KEY, String(width));
    } catch {
      return;
    }
  }, [width, resizing]);

  useEffect(() => {
    if (!resizing) return undefined;
    const { cursor, userSelect } = document.body.style;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    return () => {
      document.body.style.cursor = cursor;
      document.body.style.userSelect = userSelect;
    };
  }, [resizing]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "b") {
        event.preventDefault();
        setCollapsed((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onNewConversation();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onNewConversation]);

  useEffect(() => {
    if (!recentsOpen) return undefined;

    const onPointerDown = (event) => {
      if (recentsPanelRef.current?.contains(event.target)) return;
      if (recentsButtonRef.current?.contains(event.target)) return;
      setRecentsOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setRecentsOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [recentsOpen]);

  useEffect(() => {
    const list = conversationListRef.current;
    if (!list) return undefined;

    const updateScrollHint = () => {
      setHasMoreBelow(list.scrollTop + list.clientHeight < list.scrollHeight - 2);
      setHasScrolledDown(list.scrollTop > 2);
    };

    updateScrollHint();
    list.addEventListener("scroll", updateScrollHint, { passive: true });

    const resizeObserver = new ResizeObserver(updateScrollHint);
    resizeObserver.observe(list);
    if (conversationContentRef.current) {
      resizeObserver.observe(conversationContentRef.current);
    }

    return () => {
      list.removeEventListener("scroll", updateScrollHint);
      resizeObserver.disconnect();
    };
  }, [conversationsStatus, visibleConversations.length]);

  const iconButton = "grid size-9 shrink-0 place-items-center rounded-xl text-slate-500 transition hover:bg-[#E7DCC5] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#242023] dark:hover:text-[#F5EDE8]";

  return (
    <>
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-[286px] shrink-0 flex-col border-r border-[#DDD1BA] bg-gradient-to-b from-[#F5EDE0] via-[#F7F3EA] to-[#F3EDE1] transition-[transform,width] duration-300 ease-out dark:border-[#40343A] dark:from-[#201B1E] dark:via-[#201B1E] dark:to-[#171416] md:relative md:translate-x-0 ${recentsOpen ? "md:z-30" : "md:z-10"} ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} md:w-[var(--sidebar-w)] ${resizing ? "md:transition-none" : ""}`}
      ref={asideRef}
      style={{ "--sidebar-w": `${currentWidth}px` }}
    >
      <div className={`flex min-h-0 flex-1 flex-col overflow-hidden p-4 transition-[padding] duration-300 ${resizing ? "md:transition-none" : ""} ${compact ? "md:p-3" : ""}`}>
        <div className={`flex items-center justify-between px-1.5 ${compact ? "md:flex-col md:gap-3 md:px-0" : ""}`}>
          <a
            aria-label="Mantyra AI home"
            className="inline-flex min-w-0 items-center gap-2.5 whitespace-nowrap font-heading text-[19px] font-semibold tracking-[-0.055em] text-slate-800 no-underline dark:text-slate-100"
            href="/"
            title={compact ? "Mantyra AI" : undefined}
          >
            <MantyraLogo className="size-[38px] shrink-0" />
            <span className={`inline-flex items-center gap-1.5 ${compact || narrow ? "md:hidden" : ""}`}>
              mantyra
              <span className="rounded-md bg-lime-300 px-1.5 py-1 text-[11px] font-bold leading-none tracking-normal text-emerald-950">AI</span>
            </span>
          </a>

          <button
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-pressed={collapsed}
            className={`${iconButton} hidden md:grid`}
            onClick={toggleCollapsed}
            title={collapsed ? "Expand sidebar (Ctrl+B)" : "Collapse sidebar (Ctrl+B)"}
            type="button"
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>

          <button
            aria-label="Close menu"
            className={`${iconButton} md:hidden`}
            onClick={onCloseSidebar}
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        <button
          aria-label="New conversation"
          className={`mt-6 flex h-11 min-w-0 items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-xl bg-emerald-700 px-3.5 text-left text-xs font-medium text-white shadow-sm shadow-emerald-900/20 transition hover:bg-emerald-800 active:scale-[0.98] dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300 ${narrow ? "md:gap-2 md:px-3" : ""} ${compact ? "md:mx-auto md:w-11 md:justify-center md:px-0" : ""}`}
          onClick={onNewConversation}
          title={compact ? `New conversation (${newShortcut})` : undefined}
          type="button"
        >
          <Plus className="shrink-0" size={17} strokeWidth={2.4} />
          <span className={`min-w-0 truncate ${compact ? "md:hidden" : ""}`}>New conversation</span>
          <span className={`ml-auto shrink-0 rounded-md border border-white/25 px-1.5 py-0.5 text-[9px] text-white/80 dark:border-emerald-950/25 dark:text-emerald-950/70 ${compact || narrow ? "md:hidden" : ""}`}>{newShortcut}</span>
        </button>

        <label className={`my-4 flex h-10 items-center gap-2 rounded-xl border border-[#DDD1BA]/70 bg-[#FBF8F1]/60 px-3 text-slate-400 transition focus-within:border-emerald-700/40 focus-within:bg-[#FBF8F1] focus-within:ring-2 focus-within:ring-emerald-700/10 dark:border-[#40343A] dark:bg-[#242023] dark:focus-within:border-emerald-300/30 dark:focus-within:bg-[#242023] dark:focus-within:ring-emerald-300/10 ${compact ? "md:hidden" : ""}`}>
          <Search aria-hidden="true" size={16} className="shrink-0" />
          <input
            aria-label="Search conversations"
            className="w-full min-w-0 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400 dark:text-slate-200 dark:placeholder:text-slate-500"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search conversations"
            ref={searchInputRef}
            value={query}
          />
        </label>

        {compact && (
          <div className="mb-3 mt-3 hidden flex-col items-center gap-1 md:flex">
            <button
              aria-label="Search conversations"
              className={`${iconButton} size-11`}
              onClick={openSearch}
              title="Search conversations"
              type="button"
            >
              <Search size={18} />
            </button>
            <button
              aria-expanded={recentsOpen}
              aria-haspopup="dialog"
              aria-label="Recent conversations"
              className={`${iconButton} size-11 ${recentsOpen ? "bg-[#E7DCC5] text-slate-900 dark:bg-[#242023] dark:text-[#F5EDE8]" : ""}`}
              onClick={toggleRecents}
              ref={recentsButtonRef}
              title="Recents"
              type="button"
            >
              <MessageSquare size={18} />
            </button>
          </div>
        )}

        <div className={`flex items-center justify-between px-2 pb-2 text-[11px] font-medium text-slate-500 dark:text-slate-400 ${compact ? "md:hidden" : ""}`}>
          <span className="truncate">Your conversations</span>
          {conversations.length > 0 && (
            <span className="shrink-0 rounded-full bg-[#E7DCC5] px-1.5 py-px text-[10px] text-slate-500 dark:bg-[#242023] dark:text-slate-400">{conversations.length}</span>
          )}
        </div>
        {actionError && !renameTarget && !deleteTarget && (
          <p aria-live="polite" className="mb-2 rounded-lg bg-red-50 px-2.5 py-2 text-[11px] text-red-700 dark:bg-red-950 dark:text-red-300">
            {actionError}
          </p>
        )}

        <div className="relative min-h-0 flex-1">
          <nav
            aria-label="Your conversations"
            className={`conversation-list h-full overflow-y-auto pb-12 ${compact ? "md:hidden" : ""}`}
            ref={conversationListRef}
          >
            <div className="flex min-h-full flex-col gap-1" ref={conversationContentRef}>
              {conversationsStatus === "loading" && conversations.length === 0 && (
                <p className="m-1.5 text-[11px] leading-relaxed text-slate-400">Loading conversations…</p>
              )}
              {conversationsStatus === "failed" && conversations.length === 0 && (
                <p className="m-1.5 text-[11px] leading-relaxed text-slate-400">Conversations couldn’t be loaded.</p>
              )}
              {pinnedConversations.length > 0 && (
                <p className="mb-1 mt-1 px-2 text-[10px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">Pinned</p>
              )}
              {pinnedConversations.map((conversation) => {
                const id = conversation._id ?? conversation.id;
                return (
                  <ConversationEntry
                    active={id === selectedConversationId}
                    canDelete={!sending || id !== sendingConversationId}
                    canPin={canPinConversation}
                    conversation={conversation}
                    key={id}
                    onDelete={(item) => {
                      setActionError("");
                      setDeleteTarget(item);
                    }}
                    onOpen={onOpenConversation}
                    onPin={togglePin}
                    onRename={beginRename}
                  />
                );
              })}
              {unpinnedConversations.map((conversation) => {
                const id = conversation._id ?? conversation.id;
                return (
                  <ConversationEntry
                    active={id === selectedConversationId}
                    canDelete={!sending || id !== sendingConversationId}
                    canPin={canPinConversation}
                    conversation={conversation}
                    key={id}
                    onDelete={(item) => {
                      setActionError("");
                      setDeleteTarget(item);
                    }}
                    onOpen={onOpenConversation}
                    onPin={togglePin}
                    onRename={beginRename}
                  />
                );
              })}
              {conversationsStatus === "succeeded" && visibleConversations.length === 0 && (
                <p className="m-1.5 text-[11px] leading-relaxed text-slate-400">
                  {query ? "No conversations match your search." : "Your conversations will appear here."}
                </p>
              )}
            </div>
          </nav>
          {(hasMoreBelow || hasScrolledDown) && !compact && (
            <button
              aria-label={hasScrolledDown ? "Scroll to first conversation" : "Scroll to more conversations"}
              className="absolute bottom-2 left-1/2 grid size-8 -translate-x-1/2 place-items-center rounded-full border border-[#DDD1BA] bg-[#FBF8F1] text-slate-500 shadow-md transition hover:bg-[#F5EDE0] hover:text-emerald-900 dark:border-[#40343A] dark:bg-[#242023] dark:text-slate-300 dark:hover:bg-[#242023] dark:hover:text-emerald-200"
              onClick={() => conversationListRef.current?.scrollTo({
                top: hasScrolledDown ? 0 : conversationListRef.current.scrollHeight,
                behavior: "smooth",
              })}
              title={hasScrolledDown ? "Back to first conversation" : "Scroll to latest conversations"}
              type="button"
            >
              {hasScrolledDown ? (
                <ChevronUp aria-hidden="true" className="animate-bounce" size={17} />
              ) : (
                <ChevronDown aria-hidden="true" className="animate-bounce" size={17} />
              )}
            </button>
          )}
        </div>

        <div className={`flex min-w-0 items-center gap-2.5 border-t border-[#DDD1BA] pt-3.5 dark:border-[#40343A] ${compact ? "md:flex-col md:gap-2" : ""}`}>
          <div
            aria-hidden="true"
            className="grid size-[36px] shrink-0 place-items-center rounded-full border border-emerald-900/10 bg-emerald-100 text-[11px] font-semibold text-emerald-900 dark:border-[#40343A] dark:bg-[#242023] dark:text-emerald-200"
            title={compact ? user.name : undefined}
          >
            {initials(user.name)}
          </div>
          <div className={`flex min-w-0 flex-1 flex-col gap-0.5 ${compact || narrow ? "md:hidden" : ""}`}>
            <strong className="truncate text-[11px] font-semibold text-slate-700 dark:text-slate-200">{user.name}</strong>
            <span className="truncate text-[10px] text-slate-400">{user.email}</span>
          </div>
          <button
            aria-label="Sign out"
            className={`${iconButton} disabled:cursor-wait disabled:opacity-50 ${narrow ? "md:ml-auto" : ""}`}
            disabled={signOutSubmitting}
            onClick={onSignOut}
            title="Sign out"
            type="button"
          >
            <LogOut size={17} />
          </button>
          <ThemeToggle />
        </div>
        {signOutError && (
          <p aria-live="polite" className={`mt-2 text-[10px] leading-relaxed text-red-700 dark:text-red-300 ${compact ? "md:hidden" : ""}`}>{signOutError}</p>
        )}
      </div>

      <div
        aria-label="Resize sidebar"
        aria-orientation="vertical"
        aria-valuemax={MAX_WIDTH}
        aria-valuemin={COLLAPSED_WIDTH}
        aria-valuenow={currentWidth}
        className="group absolute inset-y-0 -right-1.5 z-20 hidden w-3 cursor-col-resize touch-none select-none outline-none md:block"
        onDoubleClick={resetWidth}
        onKeyDown={onHandleKeyDown}
        onPointerCancel={endResize}
        onPointerDown={startResize}
        onPointerMove={moveResize}
        onPointerUp={endResize}
        role="separator"
        tabIndex={0}
        title="Drag to resize, double-click to reset"
      >
        <span className={`absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 rounded-full transition-colors ${resizing ? "bg-emerald-600 dark:bg-emerald-300" : "bg-transparent group-hover:bg-emerald-600/50 group-focus-visible:bg-emerald-600 dark:group-hover:bg-emerald-300/50 dark:group-focus-visible:bg-emerald-300"}`} />
      </div>

      {compact && recentsOpen && (
        <div
          aria-label="Recent conversations"
          className="absolute left-full z-50 ml-2 hidden w-[300px] flex-col overflow-hidden rounded-2xl border border-[#DDD1BA] bg-[#FBF8F1] shadow-2xl shadow-slate-900/15 dark:border-[#40343A] dark:bg-[#242023] dark:shadow-black/50 md:flex"
          ref={recentsPanelRef}
          role="dialog"
          style={{ top: recentsPosition.top, maxHeight: recentsPosition.maxHeight }}
        >
          <div className="px-5 pb-1.5 pt-4 text-[13px] text-slate-500 dark:text-slate-400">Recents</div>
          <div className="conversation-list min-h-0 flex-1 overflow-y-auto px-2 pb-3">
            {conversationsStatus === "loading" && conversations.length === 0 && (
              <p className="px-3 py-3 text-xs text-slate-400">Loading conversations…</p>
            )}
            {conversationsStatus === "failed" && conversations.length === 0 && (
              <p className="px-3 py-3 text-xs text-slate-400">Conversations couldn’t be loaded.</p>
            )}
            {conversationsStatus === "succeeded" && conversations.length === 0 && (
              <p className="px-3 py-3 text-xs text-slate-400">Your conversations will appear here.</p>
            )}
            {orderedConversations.map((conversation) => {
              const id = conversation._id ?? conversation.id;
              return (
                <ConversationEntry
                  active={id === selectedConversationId}
                  canDelete={!sending || id !== sendingConversationId}
                  canPin={canPinConversation}
                  compact
                  conversation={conversation}
                  key={id}
                  onDelete={(item) => {
                    setActionError("");
                    setDeleteTarget(item);
                  }}
                  onOpen={openFromRecents}
                  onPin={togglePin}
                  onRename={beginRename}
                />
              );
            })}
          </div>
        </div>
      )}
    </aside>
    {renameTarget && createPortal(
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
        onKeyDown={(event) => {
          if (event.key === "Escape" && !renameSubmitting) setRenameTarget(null);
        }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !renameSubmitting) setRenameTarget(null);
        }}
      >
        <form
          aria-labelledby="rename-conversation-title"
          aria-modal="true"
          className="w-full max-w-[420px] rounded-2xl border border-[#DDD1BA] bg-[#FBF8F1] p-5 text-slate-800 shadow-2xl dark:border-[#40343A] dark:bg-[#242023] dark:text-slate-100 sm:p-6"
          onSubmit={saveRename}
          role="dialog"
        >
          <h2 className="m-0 text-lg font-semibold" id="rename-conversation-title">Rename conversation</h2>
          <p className="mb-4 mt-2 text-sm text-slate-500 dark:text-slate-400">
            Choose a name that will help you find this conversation.
          </p>
          <input
            aria-label="Conversation name"
            className="h-11 w-full rounded-xl border border-[#DDD1BA] bg-[#F7F3EA] px-3 text-sm text-slate-800 outline-none transition focus:border-emerald-700/50 focus:ring-2 focus:ring-emerald-700/15 dark:border-[#40343A] dark:bg-[#201B1E] dark:text-slate-100"
            maxLength={100}
            onChange={(event) => setRenameTitle(event.target.value)}
            ref={renameInputRef}
            value={renameTitle}
          />
          {actionError && (
            <p aria-live="polite" className="mt-2 text-xs text-red-700 dark:text-red-300">{actionError}</p>
          )}
          <div className="mt-5 flex justify-end gap-2">
            <button
              className="h-10 rounded-xl border border-[#DDD1BA] px-4 text-sm text-slate-700 transition hover:bg-[#F3EDE1] disabled:opacity-50 dark:border-[#40343A] dark:text-slate-200 dark:hover:bg-[#201B1E]"
              disabled={renameSubmitting}
              onClick={() => setRenameTarget(null)}
              type="button"
            >
              Cancel
            </button>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60 dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300"
              disabled={renameSubmitting}
              type="submit"
            >
              <Check aria-hidden="true" size={15} />
              {renameSubmitting ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>,
      document.body,
    )}
    {deleteTarget && createPortal(
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
        onKeyDown={(event) => {
          if (event.key === "Escape" && !deleteSubmitting) setDeleteTarget(null);
        }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !deleteSubmitting) setDeleteTarget(null);
        }}
      >
        <section
          aria-labelledby="delete-conversation-title"
          aria-modal="true"
          className="w-full max-w-[420px] rounded-2xl border border-[#DDD1BA] bg-[#FBF8F1] p-5 text-slate-800 shadow-2xl dark:border-[#40343A] dark:bg-[#242023] dark:text-slate-100 sm:p-6"
          role="dialog"
        >
          <h2 className="m-0 text-lg font-semibold" id="delete-conversation-title">Delete conversation?</h2>
          <p className="mb-4 mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
            “{deleteTarget.title || "New conversation"}” and all its messages will be deleted permanently. This action cannot be undone.
          </p>
          {actionError && (
            <p aria-live="polite" className="mb-3 text-xs text-red-700 dark:text-red-300">{actionError}</p>
          )}
          <div className="flex justify-end gap-2">
            <button
              className="h-10 rounded-xl border border-[#DDD1BA] px-4 text-sm text-slate-700 transition hover:bg-[#F3EDE1] disabled:opacity-50 dark:border-[#40343A] dark:text-slate-200 dark:hover:bg-[#201B1E]"
              disabled={deleteSubmitting}
              onClick={() => setDeleteTarget(null)}
              type="button"
            >
              Cancel
            </button>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-red-700 px-4 text-sm text-white transition hover:bg-red-800 disabled:cursor-wait disabled:opacity-60 dark:bg-red-700 dark:hover:bg-red-800"
              disabled={deleteSubmitting}
              onClick={confirmDelete}
              type="button"
            >
              <Trash2 aria-hidden="true" size={15} />
              {deleteSubmitting ? "Deleting…" : "Delete permanently"}
            </button>
          </div>
        </section>
      </div>,
      document.body,
    )}
    </>
  );
}