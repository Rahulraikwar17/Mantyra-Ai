import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as chatApi from "../API/chatApi.js";

function getErrorMessage(error) {
  return error.response?.data?.message ?? error.message ?? "Something went wrong. Please try again.";
}

export const fetchConversations = createAsyncThunk(
  "chat/fetchConversations",
  async (token, { rejectWithValue, signal }) => {
    try {
      return await chatApi.getConversations(token, signal);
    } catch (error) {
      if (signal.aborted) throw error;
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const fetchMessages = createAsyncThunk(
  "chat/fetchMessages",
  async ({ token, conversationId }, { rejectWithValue, signal }) => {
    try {
      return {
        conversationId,
        messages: await chatApi.getMessagesByConversation(token, conversationId, signal),
      };
    } catch (error) {
      if (signal.aborted) throw error;
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const renameConversation = createAsyncThunk(
  "chat/renameConversation",
  async ({ token, conversationId, title }, { rejectWithValue }) => {
    try {
      return await chatApi.renameConversation(token, conversationId, title);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const setConversationPinned = createAsyncThunk(
  "chat/setConversationPinned",
  async ({ token, conversationId, pinned }, { rejectWithValue }) => {
    try {
      return await chatApi.setConversationPinned(token, conversationId, pinned);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const deleteConversation = createAsyncThunk(
  "chat/deleteConversation",
  async ({ token, conversationId }, { rejectWithValue }) => {
    try {
      return await chatApi.deleteConversation(token, conversationId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const sendChatMessage = createAsyncThunk(
  "chat/sendMessage",
  async ({ token, content, conversationId }, { dispatch, rejectWithValue, signal }) => {
    try {
      await chatApi.sendMessage({
        token,
        content,
        conversationId,
        onChunk: (chunk) => dispatch(appendCurrentMessage(chunk)),
        onConversation: (conversation) => dispatch(receiveConversation({
          ...conversation,
          requestedConversationId: conversationId,
        })),
        signal,
      });
    } catch (error) {
      if (signal.aborted) throw error;
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const initialState = {
  conversations: [],
  messages: [],
  selectedConversationId: null,
  currentMessage: { conversationId: null, content: "" },
  conversationsStatus: "idle",
  messagesStatus: "idle",
  sending: false,
  error: "",
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    selectConversation(state, action) {
      state.selectedConversationId = action.payload;
      state.messages = [];
      state.messagesStatus = action.payload ? "loading" : "idle";
      state.error = "";
    },
    clearChat(state) {
      Object.assign(state, initialState);
    },
    appendCurrentMessage(state, action) {
      state.currentMessage.content += action.payload;
    },
    receiveConversation(state, action) {
      const { conversationId, title, requestedConversationId } = action.payload;
      const shouldSelectConversation =
        state.selectedConversationId === requestedConversationId ||
        (requestedConversationId === null && state.selectedConversationId === null);
      if (shouldSelectConversation) state.selectedConversationId = conversationId;
      if (state.currentMessage.conversationId === null) {
        state.currentMessage.conversationId = conversationId;
      }
      if (!state.conversations.some((conversation) => conversation._id === conversationId)) {
        state.conversations.unshift({ _id: conversationId, title, pinned: false });
      }
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchConversations.pending, (state) => {
        state.conversationsStatus = "loading";
        state.error = "";
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        const fetchedIds = new Set(action.payload.map((conversation) => conversation._id ?? conversation.id));
        const newerConversations = state.conversations.filter(
          (conversation) => !fetchedIds.has(conversation._id ?? conversation.id),
        );
        state.conversations = [...newerConversations, ...action.payload];
        state.conversationsStatus = "succeeded";
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.conversationsStatus = "failed";
        state.error = action.payload;
      })
      .addCase(fetchMessages.pending, (state) => {
        state.messagesStatus = "loading";
        state.messages = [];
        state.error = "";
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        if (state.selectedConversationId === action.payload.conversationId) {
          state.messages = action.payload.messages;
          state.messagesStatus = "succeeded";
        }
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        if (action.meta.aborted) return;
        if (state.selectedConversationId === action.meta.arg.conversationId) {
          state.messagesStatus = "failed";
          state.error = action.payload;
        }
      })
      .addCase(renameConversation.fulfilled, (state, action) => {
        const id = action.payload._id ?? action.payload.id;
        const conversation = state.conversations.find(
          (item) => (item._id ?? item.id) === id,
        );
        if (conversation) conversation.title = action.payload.title;
      })
      .addCase(setConversationPinned.fulfilled, (state, action) => {
        const id = action.payload._id ?? action.payload.id;
        const conversation = state.conversations.find(
          (item) => (item._id ?? item.id) === id,
        );
        if (conversation) conversation.pinned = action.payload.pinned;
      })
      .addCase(deleteConversation.fulfilled, (state, action) => {
        const { conversationId } = action.payload;
        state.conversations = state.conversations.filter(
          (conversation) => (conversation._id ?? conversation.id) !== conversationId,
        );
        if (state.selectedConversationId === conversationId) {
          state.selectedConversationId = null;
          state.messages = [];
          state.messagesStatus = "idle";
          state.currentMessage = { conversationId: null, content: "" };
        }
      })
      .addCase(sendChatMessage.pending, (state, action) => {
        const { content, conversationId } = action.meta.arg;
        state.error = "";
        state.sending = true;
        state.currentMessage = { conversationId, content: "" };
        state.messages.push({
          _id: `pending-${Date.now()}`,
          role: "user",
          content,
          createdAt: new Date().toISOString(),
        });
      })
      .addCase(sendChatMessage.fulfilled, (state) => {
        const { conversationId, content } = state.currentMessage;
        if (content && state.selectedConversationId === conversationId) {
          state.messages.push({
            _id: `response-${Date.now()}`,
            role: "assistant",
            content,
            createdAt: new Date().toISOString(),
          });
          state.messagesStatus = "succeeded";
        }
        state.sending = false;
        state.currentMessage = { conversationId: null, content: "" };
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.sending = false;
        state.currentMessage = { conversationId: null, content: "" };
        state.error = action.payload;
      });
  },
});

export const {
  appendCurrentMessage,
  clearChat,
  receiveConversation,
  selectConversation,
} = chatSlice.actions;
export default chatSlice.reducer;
