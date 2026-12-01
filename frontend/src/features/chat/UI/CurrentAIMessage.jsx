import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import MessageContent from "./MessageContent.jsx";
import MantyraLogo from "../../../components/MantyraLogo.jsx";

const thinkingCss = `
.db-orbs {
  position: relative;
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  animation: db-spin 2.4s linear infinite;
}

.db-orb {
  position: absolute;
  top: 5px;
  width: 20px;
  height: 20px;
  border-radius: 9999px;
  border: 1px solid rgb(var(--orb));
}

.db-orb--a {
  left: 0;
  animation: db-a 1.2s ease-in-out infinite alternate;
}

.db-orb--b {
  right: 0;
  animation: db-b 1.2s ease-in-out infinite alternate;
}

@keyframes db-spin {
  to { transform: rotate(360deg); }
}

@keyframes db-a {
  from { transform: translateX(2px); }
  to { transform: translateX(-2px); }
}

@keyframes db-b {
  from { transform: translateX(-2px); }
  to { transform: translateX(2px); }
}

@media (prefers-reduced-motion: reduce) {
  .db-orbs, .db-orb--a, .db-orb--b { animation: none; }
}
`;

function ThinkingIndicator() {
  return (
    <span
      role="status"
      aria-label="Mantyra AI is thinking"
      className="inline-flex items-center gap-3 py-1 [--orb:94_16_42] dark:[--orb:219_166_180]"
    >
      <style>{thinkingCss}</style>
      <span aria-hidden="true" className="db-orbs">
        <span className="db-orb db-orb--a" />
        <span className="db-orb db-orb--b" />
      </span>
      <span className="text-sm font-light tracking-wide text-slate-500 dark:text-slate-300">
        Thinking…
      </span>
    </span>
  );
}

export default function CurrentAIMessage({ conversationId }) {
  const messageRef = useRef(null);
  const currentContent = useSelector((state) => {
    const currentMessage = state.chat.currentMessage;
    return currentMessage.conversationId === conversationId ? currentMessage.content : null;
  });

  useEffect(() => {
    if (currentContent === null) return;
    messageRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [currentContent]);

  if (currentContent === null) return null;

  return (
    <article aria-live="polite" className="flex items-start gap-3" ref={messageRef}>
      <MantyraLogo className="mt-0.5 size-[27px] shrink-0" />
      <div className="max-w-full py-1 text-[13px] leading-[1.85] text-slate-700 sm:max-w-[660px] dark:text-slate-300">
        {currentContent ? (
          <MessageContent>{currentContent}</MessageContent>
        ) : (
          <ThinkingIndicator />
        )}
      </div>
    </article>
  );
}