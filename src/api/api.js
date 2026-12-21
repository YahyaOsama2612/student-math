import axios from "axios";
import { getToken } from "../utils/auth";
import { countryCode, getCurrent } from "../lib/currency";
// Backend URL: set VITE_API_URL in .env.development / .env.production
export const API_URL = import.meta.env.VITE_API_URL || "https://bcknd.mathshouse.net";

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // where the student is (device time zone) and the currency they see prices in: the backend charges
  // the EGP price in Egypt and the USD price (in this currency, bank transfer only) everywhere else
  config.headers["X-Country"] = countryCode();
  config.headers["X-Currency"] = getCurrent();
  return config;
});

// A login that is over (expired, or the password was changed): back to the login page to log in again.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const sentToken = Boolean(error?.config?.headers?.Authorization);
    if (error?.response?.status === 401 && sentToken) {
      localStorage.removeItem("token");
      localStorage.removeItem("isImpersonated");
      if (window.location.pathname !== "/") window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export default api;
