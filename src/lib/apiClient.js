// Talks to the school-sb Spring Boot API.
//
// Backend context-path is "/school" (server.servlet.context-path=/school in
// application.properties), so NEXT_PUBLIC_API_BASE_URL should already include
// it, e.g. http://localhost:8080/school
//
// Every controller response is wrapped by ResponseWrapperAdvice into:
//   { "result": true|false, "data": <payload>|null, "error": <details>|null }
//
// The JWT returned from /api/auth/login is already prefixed with "Bearer_"
// (see LoginResponseDTO.token / JwtAuthenticationFilter). We store that exact
// string and send it back verbatim in the Authorization header - the backend
// filter accepts either "Bearer <jwt>" or "Bearer_<jwt>".

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/school";

export const TOKEN_STORAGE_KEY = "school_admin_token";
export const USER_STORAGE_KEY = "school_admin_user";

export class ApiError extends Error {
  constructor(message, { status, details } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

function getStoredToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

/**
 * Extracts a human-readable message from the ApiResponse.error field, which
 * can be a plain string or a { message, details: {field: msg} } object (see
 * GlobalExceptionHandler's validation error shape).
 */
function extractErrorMessage(errorField, fallback) {
  if (!errorField) return fallback;
  if (typeof errorField === "string") return errorField;
  if (typeof errorField === "object") {
    const parts = [];
    if (errorField.message) parts.push(errorField.message);
    if (errorField.details && typeof errorField.details === "object") {
      parts.push(
        Object.entries(errorField.details)
          .map(([field, msg]) => `${field}: ${msg}`)
          .join("; ")
      );
    }
    if (parts.length) return parts.join(" — ");
  }
  return fallback;
}

/**
 * Low-level request helper. Always talks JSON, always unwraps ApiResponse.
 *
 * @param {string} path - e.g. "/api/grades" (relative to API_BASE_URL)
 * @param {object} options
 * @param {string} [options.method]
 * @param {object} [options.body]
 * @param {boolean} [options.auth] - attach Authorization header if a token is stored
 */
export async function apiRequest(path, { method = "GET", body, auth = false } = {}) {
  const headers = { Accept: "application/json" };
  let fetchBody;

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    fetchBody = JSON.stringify(body);
  }

  if (auth) {
    const token = getStoredToken();
    if (token) headers.Authorization = token;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: fetchBody,
    });
  } catch (networkErr) {
    throw new ApiError(
      `Could not reach the API at ${API_BASE_URL}. Is the Spring Boot app running? (${networkErr.message})`,
      { status: 0 }
    );
  }

  // 204 No Content (DELETE endpoints) - nothing to parse.
  if (response.status === 204) {
    return null;
  }

  let payload = null;
  const text = await response.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      // Non-JSON body (shouldn't normally happen given ResponseWrapperAdvice).
      if (!response.ok) {
        throw new ApiError(text || `Request failed with status ${response.status}`, {
          status: response.status,
        });
      }
      return text;
    }
  }

  // Standard ApiResponse envelope: { result, data, error }
  if (payload && typeof payload === "object" && "result" in payload) {
    if (!response.ok || payload.result === false) {
      throw new ApiError(
        extractErrorMessage(payload.error, `Request failed with status ${response.status}`),
        { status: response.status, details: payload.error }
      );
    }
    return payload.data;
  }

  // Fallback for any unwrapped response.
  if (!response.ok) {
    throw new ApiError(`Request failed with status ${response.status}`, {
      status: response.status,
    });
  }
  return payload;
}

export const api = {
  get: (path, opts) => apiRequest(path, { ...opts, method: "GET" }),
  post: (path, body, opts) => apiRequest(path, { ...opts, method: "POST", body }),
  put: (path, body, opts) => apiRequest(path, { ...opts, method: "PUT", body }),
  del: (path, opts) => apiRequest(path, { ...opts, method: "DELETE" }),
};

/** POST /api/auth/login - the only endpoint that doesn't require a token. */
export async function login(username, password) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: { username, password },
  });
}
