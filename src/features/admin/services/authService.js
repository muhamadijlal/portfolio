import { api } from "./apiClient.js";
import { sessionStore } from "./session.js";

let boot = null;

/** Cek sesi sekali saat admin dibuka (me -> refresh senyap bila access habis). Tanpa dialog bila tidak ada sesi. */
export function restoreSession() {
  boot ??= api
    .get("/api/auth/me", { interactive: false })
    .then((data) => sessionStore.setAuthenticated(data.user))
    .catch(() => sessionStore.setAnonymous());
  return boot;
}

/** Dipakai juga oleh dialog "Sesi berakhir": setAuthenticated menyelesaikan request yang menunggu.
 * @returns {Promise<{ id: string, email: string, role: string }>} */
export async function login({ email, password }) {
  const data = await api.post("/api/auth/login", { email, password }, { auth: false });
  sessionStore.setAuthenticated(data.user);
  return data.user;
}

export async function logout() {
  await api.post("/api/auth/logout", undefined, { auth: false });
  sessionStore.endSession("logout");
}

/** Sukses = semua refresh token dicabut server; klien mengakhiri sesi (tanpa autologin). */
export async function changePassword({ currentPassword, newPassword }) {
  await api.post("/api/auth/change-password", { currentPassword, newPassword });
  sessionStore.endSession("password-changed");
}
