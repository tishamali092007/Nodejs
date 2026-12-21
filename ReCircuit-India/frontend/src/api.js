import axios from "axios";

const baseURL = (typeof process !== "undefined" && process.env && process.env.REACT_APP_API_URL) || "http://localhost:5000/api";
export const api = axios.create({ baseURL, withCredentials: true, headers: { "Content-Type": "application/json" } });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("rc_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((res) => res, (error) => {
  if (error.response?.status === 401 && !(error.config?.url || "").startsWith("/auth/login")) {
    localStorage.removeItem("rc_token"); localStorage.removeItem("rc_user");
    window.location.assign("/login");
  }
  return Promise.reject(error);
});
export const unwrap = (response) => response?.data?.data ?? response?.data ?? {};
export const getError = (error) => {
  if (error?.code === "ERR_NETWORK") return "Cannot connect to the ReCircuit backend at http://localhost:5000. This is not necessarily an internet problem. Start the backend, then open http://localhost:5000/api/health. If the health URL works, check CORS: backend/.env should contain CLIENT_URL=http://localhost:5173 and the backend must be restarted after changing it.";
  if (error?.code === "ECONNABORTED") return "The backend took too long to respond. Check the backend terminal and try again.";
  return error?.response?.data?.message || error?.response?.data?.error || error.message || "Something went wrong. Please try again.";
};
