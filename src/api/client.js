const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:4000/api";

export function getGuestId() {
  let guestId = localStorage.getItem("soundslayer_guest_id");

  if (!guestId) {
    guestId = crypto.randomUUID();
    localStorage.setItem("soundslayer_guest_id", guestId);
  }

  return guestId;
}

export function getToken() {
  return localStorage.getItem("soundslayer_token");
}

export function saveSession({ token, user }) {
  localStorage.setItem("soundslayer_token", token);
  localStorage.setItem("soundslayer_user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("soundslayer_token");
  localStorage.removeItem("soundslayer_user");
}

export function getSavedUser() {
  const savedUser = localStorage.getItem("soundslayer_user");
  return savedUser ? JSON.parse(savedUser) : null;
}

export async function apiFetch(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    "x-guest-id": getGuestId(),
    ...(options.headers || {}),
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    const text = await response.text();
    let data = {};

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    if (!response.ok) {
      throw new Error(data.message || "API request failed.");
    }

    return data;
  } catch (error) {
    if (error instanceof Error && error.message) {
      throw error;
    }

    throw new Error("The backend is currently unavailable. Please try again shortly.");
  }
}
