import axios from "axios";
import { apiBaseUrl } from "../../api/apiBaseUrl.js";

const DEFAULT_ERROR = "The request could not be completed.";

const client = axios.create({
  // Trailing slash hata do taaki "//auth" jaisa URL na bane
  baseURL: `${String(apiBaseUrl).replace(/\/+$/, "")}/auth`,
  withCredentials: true,
  timeout: 60000, // Render free plan cold start ke liye
  headers: { "Content-Type": "application/json" },
});

let refreshRequest;

/**
 * Converts any axios/network failure into an Error carrying the backend's
 * message (axios otherwise throws a generic "Request failed with status code 401").
 */
function toError(error) {
  if (!axios.isAxiosError(error)) return error;

  let message = error.response?.data?.message;
  if (!message) {
    if (error.code === "ECONNABORTED") {
      message = "The request timed out. Please try again.";
    } else if (!error.response) {
      message = "Unable to reach the server. Check your connection.";
    } else {
      message = DEFAULT_ERROR;
    }
  }

  const wrapped = new Error(message, { cause: error });
  wrapped.response = error.response;
  wrapped.status = error.response?.status;
  return wrapped;
}

/**
 * Runs a request, validates the `{ success, data, message }` envelope and
 * returns the inner `data` payload.
 */
async function request(config) {
  try {
    const response = await client.request(config);
    if (!response.data?.success) {
      throw new Error(response.data?.message ?? DEFAULT_ERROR);
    }
    return response.data.data;
  } catch (error) {
    throw toError(error);
  }
}

/**
 * Creates a Mantyra AI account.
 * @param {{ name: string, email: string, password: string }} input Registration details.
 * @returns {Promise<{ user: object, accessToken: string }>}
 */
export function register(input) {
  return request({ method: "post", url: "/register", data: input });
}

/**
 * Starts an authenticated session.
 * @param {{ email: string, password: string }} input Login credentials.
 * @returns {Promise<{ user: object, accessToken: string }>}
 */
export function login(input) {
  return request({ method: "post", url: "/login", data: input });
}

/**
 * Rotates the current refresh cookie and restores the session.
 * Concurrent calls share one in-flight request.
 * @returns {Promise<{ user: object, accessToken: string }>}
 */
export function refreshSession() {
  if (!refreshRequest) {
    refreshRequest = request({ method: "post", url: "/refresh" }).finally(() => {
      refreshRequest = undefined;
    });
  }
  return refreshRequest;
}

/**
 * Ends the current session.
 * @returns {Promise<void>}
 */
export async function logout() {
  await request({ method: "post", url: "/logout" });
}