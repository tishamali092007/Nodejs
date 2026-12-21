import { configureStore, createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
  name: "auth",
  initialState: { token: localStorage.getItem("rc_token") || "", user: JSON.parse(localStorage.getItem("rc_user") || "null") },
  reducers: {
    setCredentials(state, action) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      localStorage.setItem("rc_token", state.token);
      localStorage.setItem("rc_user", JSON.stringify(state.user));
    },
    clearCredentials(state) {
      state.token = ""; state.user = null;
      localStorage.removeItem("rc_token"); localStorage.removeItem("rc_user");
    },
    updateUser(state, action) {
      state.user = action.payload; localStorage.setItem("rc_user", JSON.stringify(action.payload));
    }
  }
});
export const { setCredentials, clearCredentials, updateUser } = authSlice.actions;
export const store = configureStore({ reducer: { auth: authSlice.reducer } });