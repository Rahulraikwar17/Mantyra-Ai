import axios from "axios";
import { apiBaseUrl } from "../../api/apiBaseUrl.js";

const client = axios.create({
  baseURL: `${apiBaseUrl}/auth`,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

let refreshRequest;

function unwrap(response) {
  if (!response.data?.success) {
    throw new Error(response.data?.message ?? "The request could not be completed.");
  }
  return response.data;
}

/**
 * Creates a Mantyra AI account.
 * @param {{ name: string, email: string, password: string }} input Registration details.
 * @returns {Promise<{ user: object, accessToken: string }>}
 */
export async function register(input) {
  const response = await client.post("/register", input);
  return unwrap(response).data;
}

/**
 * Starts an authenticated session.
 * @param {{ email: string, password: string }} input Login credentials.
 * @returns {Promise<{ user: object, accessToken: string }>}
 */
export async function login(input) {
  const response = await client.post("/login", input);
  return unwrap(response).data;
}

/**
 * Rotates the current refresh cookie and restores the session.
 * @returns {Promise<{ user: object, accessToken: string }>}
 */
export function refreshSession() {
  if (!refreshRequest) {
    refreshRequest = client.post("/refresh")
      .then(unwrap)
      .then((result) => result.data)
      .finally(() => {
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
  const response = await client.post("/logout");
  unwrap(response);
}
