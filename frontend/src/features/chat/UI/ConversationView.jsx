import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Lightbulb,
  ListChecks,
  Menu,
  MessageSquareText,
  Square,
} from "lucide-react";
import CurrentAIMessage from "./CurrentAIMessage.jsx";
import MessageContent from "./MessageContent.jsx";
import MantyraLogo from "../../../components/MantyraLogo.jsx";

const suggestions = [
  { icon: Lightbulb, text: "Help me think through a new idea" },
  { icon: BookOpen, text: "Explain something I’ve been curious about" },
  { icon: ListChecks, text: "Turn my notes into a clear plan" },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 5) return "Burning the midnight oil?";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatTime(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function autosize(el) {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
}

function Message({ message }) {
  const isUser = message.role === "user";
  const time = formatTime(message.createdAt);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const id = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(id);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
    } catch {
      return;
    }
  }

  return (
    <article className={`group flex items-start gap-3 ${isUser ? "justify-end" : ""}`}>
      {!isUser && (
        <MantyraLogo className="mt-0.5 size-7 shrink-0" />
      )}
      {isUser ? (
        <div className="max-w-[82%] rounded-[18px_18px_5px_18px] bg-emerald-700 px-4 py-3 text-sm leading-7 text-white shadow-sm shadow-emerald-900/10 dark:bg-emerald-800 dark:text-[#F5EDE8] sm:max-w-[560px]">
          <p className="m-0 whitespace-pre-wrap [overflow-wrap:anywhere]">{message.content}</p>
        </div>
      ) : (
        <div className="min-w-0 max-w-full sm:max-w-[680px]">
          <div className="py-1 text-sm leading-[1.85] text-slate-700 dark:text-slate-300">
            <MessageContent>{message.content}</MessageContent>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400 transition sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
            {typeof message.content === "string" && (
              <button
                aria-label={copied ? "Copied" : "Copy message"}
                className={`inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs text-slate-500 transition hover:bg-[#F3EDE1] hover:text-slate-700 dark:text-slate-400 dark:hover:bg-[#242023] dark:hover:text-slate-200 ${focusRing}`}
                onClick={copy}
                type="button"
              >
                {copied ? <Check className="text-emerald-600 dark:text-emerald-300" size={13} /> : <Copy size={13} />}
                {copied ? "Copied" : "Copy"}
              </button>
            )}
            {time && <span>{time}</span>}
          </div>
        </div>
      )}
    </article>
  );
}

function MessageList({ conversationId, follow }) {
  const messages = useSelector((state) => state.chat.messages);
  const messagesStatus = useSelector((state) => state.chat.messagesStatus);
  const isSending = useSelector((state) => state.chat.sending);
  const previousCount = useRef(0);
  const hasMessages = messages.length > 0;

  useEffect(() => {
    follow(previousCount.current === 0 ? "auto" : "smooth");
    previousCount.current = messages.length;
  }, [messages.length, isSending, follow]);

  if (messagesStatus === "loading" && !hasMessages) {
    return (
      <div className="flex flex-1 items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <span className="size-4 animate-spin rounded-full border-2 border-stone-300 border-t-emerald-800 dark:border-slate-700 dark:border-t-emerald-200" /> Loading conversation
      </div>
    );
  }
  if (messagesStatus === "failed" && !hasMessages) {
    return (
      <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-red-700 dark:text-red-300">
        This conversation couldn’t be loaded. Select it again to retry.
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-[calc(100%_-_30px)] max-w-[760px] flex-col gap-6 pt-7 sm:w-[calc(100%_-_48px)] sm:gap-7 sm:pt-10">
      {messages.map((message, index) => (
        <Message key={message._id ?? `${message.role}-${index}`} message={message} />
      ))}
      {isSending && <CurrentAIMessage conversationId={conversationId} />}
    </div>
  );
}

function EmptyConversation({ onSuggestion }) {
  const [greeting] = useState(getGreeting);

  return (
    <div className="m-auto w-[calc(100%_-_34px)] max-w-[640px] py-10 text-center sm:w-[calc(100%_-_40px)] sm:py-14">
      <MantyraLogo className="mx-auto mb-5 size-14" />
      <p className="mb-2 text-sm font-medium text-emerald-800 dark:text-emerald-300">{greeting}</p>
      <h1 className="m-0 text-[clamp(30px,4.2vw,42px)] font-semibold leading-tight tracking-[-0.05em] text-slate-800 dark:text-slate-100">
        What’s on your mind?
      </h1>
      <p className="mx-auto mt-3 max-w-[400px] text-sm leading-7 text-slate-500 dark:text-slate-400">
        Ask a question, explore an idea, or start wherever your thoughts take you.
      </p>
      <div className="mx-auto mt-8 grid max-w-[400px] grid-cols-1 gap-2.5 sm:max-w-none sm:grid-cols-3">
        {suggestions.map(({ icon: Icon, text }) => (
          <button
            className={`group relative flex items-center gap-3 rounded-2xl border border-[#DDD1BA] bg-[#F7F3EA] p-3.5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-700/30 hover:shadow-md dark:border-[#40343A] dark:bg-[#242023] dark:hover:border-emerald-200/20 sm:flex-col sm:items-start sm:gap-4 sm:p-4 ${focusRing}`}
            key={text}
            onClick={() => onSuggestion(text)}
            type="button"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#EDE3CD] text-emerald-800 dark:bg-[#242023] dark:text-emerald-300">
              <Icon size={16} />
            </span>
            <span className="pr-5 text-[13px] leading-snug text-slate-600 dark:text-slate-300 sm:pr-0">{text}</span>
            <ArrowUpRight className="absolute right-3 top-3.5 text-slate-300 transition group-hover:text-emerald-700 dark:text-slate-600 dark:group-hover:text-emerald-300 sm:top-4" size={15} />
          </button>
        ))}
      </div>
    </div>
  );
}

function Composer({ initialDraft = "", inputRef, onSend, onStop, sending }) {
  const [draft, setDraft] = useState(initialDraft);
  const canSend = draft.trim().length > 0 && !sending;
  const showStop = sending && typeof onStop === "function";

  useEffect(() => {
    const el = inputRef.current;
    if (!el || !initialDraft) return;
    el.focus();
    autosize(el);
    el.setSelectionRange(el.value.length, el.value.length);
  }, [initialDraft, inputRef]);

  function submit(event) {
    event.preventDefault();
    if (!canSend) return;
    onSend(draft);
    setDraft("");
    if (inputRef.current) inputRef.current.style.height = "auto";
  }

  function handleChange(event) {
    setDraft(event.target.value);
    autosize(event.target);
  }

  function handleKeyDown(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
    if (event.key === "Escape") event.currentTarget.blur();
  }

  return (
    <div>
      <form
        className="flex items-end gap-2 rounded-[26px] border border-[#DDD1BA] bg-[#F7F3EA] py-1.5 pl-5 pr-1.5 shadow-[0_8px_24px_-12px_rgb(15_23_42_/_22%)] transition focus-within:border-emerald-700/40 focus-within:ring-4 focus-within:ring-emerald-600/10 dark:border-[#40343A] dark:bg-[#242023] dark:shadow-[0_8px_24px_-12px_rgb(0_0_0_/_70%)] dark:focus-within:border-emerald-200/30 dark:focus-within:ring-emerald-200/5"
        onSubmit={submit}
      >
        <textarea
          aria-label="Message Mantyra AI"
          className="block max-h-40 min-h-9 min-w-0 flex-1 resize-none border-0 bg-transparent px-0 py-2 text-sm leading-5 text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Message Mantyra AI…"
          ref={inputRef}
          rows={1}
          value={draft}
        />
        {!draft && (
          <kbd aria-hidden="true" className="mb-2 hidden size-5 shrink-0 place-items-center rounded border border-[#DDD1BA] text-[11px] text-slate-400 dark:border-[#40343A] dark:text-slate-500 md:grid">/</kbd>
        )}
        <button
          aria-label={showStop ? "Stop generating" : sending ? "Mantyra AI is responding" : "Send message"}
          className={`grid size-9 shrink-0 place-items-center rounded-full bg-emerald-700 text-white shadow-sm shadow-emerald-900/20 transition hover:bg-emerald-800 active:scale-95 disabled:cursor-not-allowed disabled:bg-[#E7DCC5] disabled:text-slate-400 disabled:shadow-none dark:bg-emerald-400 dark:text-[#F5EDE8] dark:hover:bg-[#6B1636] dark:disabled:bg-[#242023] dark:disabled:text-slate-500 ${focusRing}`}
          disabled={showStop ? false : !canSend}
          onClick={showStop ? onStop : undefined}
          type={showStop ? "button" : "submit"}
        >
          {showStop ? (
            <Square fill="currentColor" size={12} />
          ) : sending ? (
            <span className="size-4 animate-spin rounded-full border-2 border-[#F5EDE8]/40 border-t-[#F5EDE8] dark:border-[#F5EDE8]/30 dark:border-t-[#F5EDE8]" />
          ) : (
            <ArrowUp size={17} strokeWidth={2.4} />
          )}
        </button>
      </form>
      <p className="mb-0 mt-2 text-center text-[11px] text-slate-400">Mantyra AI can make mistakes. Check important information.</p>
    </div>
  );
}

export default function ConversationView({
  conversation,
  error,
  onMenuClick,
  onSend,
  onStop,
  selectedConversationId,
  sending,
}) {
  const [suggestedDraft, setSuggestedDraft] = useState("");
  const [showJump, setShowJump] = useState(false);
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const inputRef = useRef(null);
  const stickRef = useRef(true);

  const follow = useCallback((behavior = "smooth") => {
    stickRef.current = true;
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  function onScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const away = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickRef.current = away < 80;
    setShowJump(away > 240);
  }

  useEffect(() => {
    const content = contentRef.current;
    if (!content || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => {
      if (stickRef.current) follow("auto");
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, [follow]);

  useEffect(() => {
    setSuggestedDraft("");
  }, [selectedConversationId]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
      event.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const title = conversation?.title || "New conversation";

  return (
    <section className="relative flex min-w-0 flex-1 flex-col bg-[#FBF8F1] dark:bg-slate-950">
      <header className="flex h-[57px] shrink-0 items-center gap-2.5 border-b border-[#DDD1BA]/70 px-3.5 sm:h-[62px] sm:gap-3 sm:px-[30px] dark:border-[#40343A]">
        <button aria-label="Open conversations" className={`grid size-[34px] shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-[#F3EDE1] md:hidden dark:text-slate-400 dark:hover:bg-[#242023] ${focusRing}`} onClick={onMenuClick} type="button">
          <Menu size={19} />
        </button>
        <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-700 sm:text-[13px] dark:text-slate-200">
          <MessageSquareText aria-hidden="true" className="shrink-0 text-emerald-700 dark:text-emerald-300" size={16} />
          <span className="truncate">{selectedConversationId ? title : "New conversation"}</span>
        </div>
        <div className="ml-auto inline-flex shrink-0 items-center gap-2 rounded-full border border-[#DDD1BA] bg-[#F3EDE1] px-2.5 py-1.5 text-[11px] text-slate-500 dark:border-[#40343A] dark:bg-[#242023] dark:text-slate-300">
          <span className={`size-1.5 rounded-full ring-[3px] ${sending ? "animate-pulse bg-amber-500 ring-amber-100 dark:bg-amber-300 dark:ring-amber-950" : "bg-emerald-600 ring-emerald-100 dark:bg-emerald-300 dark:ring-emerald-950"}`} />
          {sending ? "Thinking…" : "Mantyra AI"}
        </div>
      </header>

      {error && (
        <div aria-live="polite" className="absolute left-1/2 top-[68px] z-30 max-w-[calc(100%_-_32px)] -translate-x-1/2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 shadow-sm dark:border-red-900 dark:bg-red-950 dark:text-red-200 sm:top-[74px]">
          {error}
        </div>
      )}

      <div className="relative min-h-0 flex-1">
        <div className="flex h-full flex-col overflow-y-auto overscroll-contain [scrollbar-color:rgb(120_113_108_/_0.35)_transparent] [scrollbar-width:thin] dark:[scrollbar-color:rgb(148_163_184_/_0.3)_transparent]" onScroll={onScroll} ref={scrollRef}>
          <div className="flex min-h-full flex-1 flex-col pb-8" ref={contentRef}>
            {!selectedConversationId && !sending ? (
              <EmptyConversation onSuggestion={setSuggestedDraft} />
            ) : (
              <MessageList conversationId={selectedConversationId} follow={follow} />
            )}
          </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[#FBF8F1] to-transparent dark:from-slate-950" />
        <button
          aria-label="Scroll to latest message"
          className={`absolute bottom-3 left-1/2 z-10 grid size-9 -translate-x-1/2 place-items-center rounded-full border border-[#DDD1BA] bg-[#F7F3EA] text-slate-600 shadow-lg transition duration-200 hover:text-emerald-800 dark:border-[#40343A] dark:bg-[#242023] dark:text-slate-300 dark:hover:text-emerald-200 ${focusRing} ${showJump ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`}
          onClick={() => follow("smooth")}
          tabIndex={showJump ? 0 : -1}
          type="button"
        >
          <ArrowDown size={16} />
        </button>
      </div>

      <div className="shrink-0 bg-[#FBF8F1] px-[15px] pb-[max(12px,env(safe-area-inset-bottom))] sm:px-6 sm:pb-4 dark:bg-slate-950">
        <div className="mx-auto w-full max-w-[760px]">
          <Composer
            initialDraft={suggestedDraft}
            inputRef={inputRef}
            key={suggestedDraft}
            onSend={onSend}
            onStop={onStop}
            sending={sending}
          />
        </div>
      </div>
    </section>
  );
}