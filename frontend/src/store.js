import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./features/auth/State/authSlice.js";
import chatReducer from "./features/chat/State/chatSlice.js";
import themeReducer from "./features/theme/State/themeSlice.js";

export const store = configureStore({
  reducer: { auth: authReducer, chat: chatReducer, theme: themeReducer },
});
