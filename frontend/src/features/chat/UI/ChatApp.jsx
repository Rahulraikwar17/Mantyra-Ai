import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearChat,
  deleteConversation,
  fetchConversations,
  fetchMessages,
  renameConversation,
  selectConversation,
  setConversationPinned,
  sendChatMessage,
} from "../State/chatSlice.js";
import ConversationSidebar from "./ConversationSidebar.jsx";
import ConversationView from "./ConversationView.jsx";

export default function ChatApp({ auth }) {
  const dispatch = useDispatch();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const activeRequests = useRef(new Set());
  const conversations = useSelector((state) => state.chat.conversations);
  const conversationsStatus = useSelector((state) => state.chat.conversationsStatus);
  const selectedConversationId = useSelector((state) => state.chat.selectedConversationId);
  const sending = useSelector((state) => state.chat.sending);
  const sendingConversationId = useSelector((state) => state.chat.currentMessage.conversationId);
  const error = useSelector((state) => state.chat.error);

  useEffect(() => {
    dispatch(clearChat());
    const request = dispatch(fetchConversations(auth.accessToken));
    activeRequests.current.add(request);
    request.finally(() => activeRequests.current.delete(request));
    return () => {
      activeRequests.current.forEach((activeRequest) => activeRequest.abort());
      activeRequests.current.clear();
      dispatch(clearChat());
    };
  }, [auth.accessToken, dispatch]);

  const selectedConversation = conversations.find(
    (conversation) => (conversation._id ?? conversation.id) === selectedConversationId,
  );

  function openConversation(conversation) {
    const conversationId = conversation._id ?? conversation.id;
    dispatch(selectConversation(conversationId));
    const request = dispatch(fetchMessages({ token: auth.accessToken, conversationId }));
    activeRequests.current.add(request);
    request.finally(() => activeRequests.current.delete(request));
    setSidebarOpen(false);
  }

  function startNewConversation() {
    dispatch(selectConversation(null));
    setSidebarOpen(false);
  }

  function renameExistingConversation(conversationId, title) {
    return dispatch(renameConversation({
      token: auth.accessToken,
      conversationId,
      title,
    })).unwrap();
  }

  function setPinnedConversation(conversationId, pinned) {
    return dispatch(setConversationPinned({
      token: auth.accessToken,
      conversationId,
      pinned,
    })).unwrap();
  }

  function deleteExistingConversation(conversationId) {
    return dispatch(deleteConversation({
      token: auth.accessToken,
      conversationId,
    })).unwrap();
  }

  function submitMessage(content) {
    if (!content.trim() || sending) return;
    const request = dispatch(sendChatMessage({
      token: auth.accessToken,
      content: content.trim(),
      conversationId: selectedConversationId,
    }));
    activeRequests.current.add(request);
    request.finally(() => activeRequests.current.delete(request));
  }

  return (
    <main className="flex h-dvh w-full overflow-hidden bg-[#FBF8F1] text-slate-800 dark:bg-slate-950 dark:text-slate-100">
      {sidebarOpen && (
        <button
          aria-label="Close conversation menu"
          className="fixed inset-0 z-30 bg-slate-950/30 md:hidden"
          onClick={() => setSidebarOpen(false)}
          type="button"
        />
      )}
      <ConversationSidebar
        conversations={conversations}
        conversationsStatus={conversationsStatus}
        onCloseSidebar={() => setSidebarOpen(false)}
        onDeleteConversation={deleteExistingConversation}
        onNewConversation={startNewConversation}
        onOpenConversation={openConversation}
        onRenameConversation={renameExistingConversation}
        onSignOut={auth.signOut}
        onSetConversationPinned={setPinnedConversation}
        signOutError={auth.error}
        signOutSubmitting={auth.submitting}
        selectedConversationId={selectedConversationId}
        sending={sending}
        sendingConversationId={sendingConversationId}
        sidebarOpen={sidebarOpen}
        user={auth.user}
      />
      <ConversationView
        conversation={selectedConversation}
        error={error}
        onMenuClick={() => setSidebarOpen(true)}
        onSend={submitMessage}
        selectedConversationId={selectedConversationId}
        sending={sending}
      />
    </main>
  );
}
