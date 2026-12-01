import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  accessToken: null,
  status: "loading",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setSession(state, action) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.status = "authenticated";
    },
    clearSession(state) {
      state.user = null;
      state.accessToken = null;
      state.status = "anonymous";
    },
    setAuthLoading(state) {
      state.status = "loading";
    },
  },
});

export const { setSession, clearSession, setAuthLoading } = authSlice.actions;
export default authSlice.reducer;
