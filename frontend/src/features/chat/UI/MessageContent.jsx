import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/50";

function getTextContent(children) {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(getTextContent).join("");
  }
  if (children && typeof children === "object" && "props" in children) {
    return getTextContent(children.props.children);
  }
  return "";
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    // Fall back for browsers or contexts where the Clipboard API is unavailable.
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  try {
    textarea.select();
    if (!document.execCommand("copy")) {
      throw new Error("Copy command was unsuccessful");
    }
  } finally {
    textarea.remove();
  }
}

function hideBrokenImage(event) {
  event.currentTarget.style.display = "none";
}

function CodeBlock({ children }) {
  const [copyState, setCopyState] = useState("idle");
  const codeElement = Array.isArray(children) ? children[0] : children;
  const codeText = getTextContent(codeElement?.props?.children);
  const languageClass = codeElement?.props?.className ?? "";
  const language = languageClass.match(/language-([\w-]+)/)?.[1];

  useEffect(() => {
    if (copyState === "idle") return undefined;
    const timeout = setTimeout(() => setCopyState("idle"), 1800);
    return () => clearTimeout(timeout);
  }, [copyState]);

  async function handleCopy() {
    try {
      await copyText(codeText);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <div className="my-3 overflow-hidden rounded-lg bg-[#F3EDE1] dark:bg-slate-900">
      <div className="flex min-h-10 items-center justify-between gap-3 border-b border-[#DDD1BA] px-3 dark:border-slate-700">
        <span className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
          {language || "Code"}
        </span>
        <button
          aria-label={copyState === "copied" ? "Code copied" : copyState === "failed" ? "Could not copy code" : "Copy code"}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs text-slate-600 transition hover:bg-[#E9E0D1] hover:text-slate-900 dark:text-slate-300 dark:hover:bg-[#242023] dark:hover:text-slate-100 ${focusRing}`}
          onClick={handleCopy}
          type="button"
        >
          {copyState === "copied" ? (
            <Check aria-hidden="true" size={13} />
          ) : (
            <Copy aria-hidden="true" size={13} />
          )}
          {copyState === "copied" ? "Copied" : copyState === "failed" ? "Copy failed" : "Copy"}
        </button>
      </div>
      <pre className="m-0 overflow-x-auto p-3 font-mono text-xs leading-relaxed [&_code]:rounded-none [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[1em]">
        {children}
      </pre>
    </div>
  );
}

const markdownComponents = {
  h1: ({ children }) => <h1 className="mb-3 mt-5 text-2xl font-semibold tracking-tight text-slate-900 first:mt-0 dark:text-slate-100">{children}</h1>,
  h2: ({ children }) => <h2 className="mb-2 mt-5 text-xl font-semibold tracking-tight text-slate-900 first:mt-0 dark:text-slate-100">{children}</h2>,
  h3: ({ children }) => <h3 className="mb-2 mt-4 text-lg font-semibold text-slate-900 first:mt-0 dark:text-slate-100">{children}</h3>,
  p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-slate-900 dark:text-slate-100">{children}</strong>,
  ul: ({ children }) => <ul className="mb-3 list-disc space-y-1 pl-6 last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="mb-3 list-decimal space-y-1 pl-6 last:mb-0">{children}</ol>,
  li: ({ children }) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }) => <blockquote className="my-3 border-l-2 border-emerald-700/40 pl-4 text-slate-500 dark:border-[#40343A] dark:text-slate-400">{children}</blockquote>,
  a: ({ children, href }) => (
    <a
      className="text-emerald-800 underline underline-offset-2 dark:text-emerald-300"
      href={href}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children}
    </a>
  ),
  img: ({ src, alt }) => (
    <img
      alt={alt ?? ""}
      className="my-3 max-h-80 max-w-full rounded-lg object-cover"
      loading="lazy"
      onError={hideBrokenImage}
      referrerPolicy="no-referrer"
      src={src}
    />
  ),
  hr: () => <hr className="my-5 border-[#DDD1BA] dark:border-slate-700" />,
  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
  code: ({ children }) => <code className="rounded bg-[#F3EDE1] px-1 py-0.5 font-mono text-[0.9em] dark:bg-[#242023]">{children}</code>,
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto">
      <table className="w-full border-collapse text-left text-[0.9em]">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border border-[#DDD1BA] bg-[#F3EDE1] px-3 py-2 font-semibold dark:border-slate-700 dark:bg-slate-900">{children}</th>,
  td: ({ children }) => <td className="border border-[#DDD1BA] px-3 py-2 dark:border-slate-700">{children}</td>,
};

export default function MessageContent({ children, images = [] }) {
  const imageList = Array.isArray(images) ? images.filter(Boolean) : [];

  return (
    <div className="[overflow-wrap:anywhere]">
      <ReactMarkdown components={markdownComponents} remarkPlugins={[remarkGfm]}>
        {children}
      </ReactMarkdown>
      {imageList.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {imageList.map((src, index) => (
            <img
              key={`${src}-${index}`}
              alt="Search result"
              className="h-40 max-w-full rounded-lg object-cover"
              loading="lazy"
              onError={hideBrokenImage}
              referrerPolicy="no-referrer"
              src={src}
            />
          ))}
        </div>
      )}
    </div>
  );
}