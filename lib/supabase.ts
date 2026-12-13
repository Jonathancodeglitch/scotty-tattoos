// Tiny Supabase client for the gallery and the admin page.
// Uses Supabase's plain web APIs with fetch, so nothing extra needs installing.
//
// Setup (once): create a free project at supabase.com, run supabase/setup.sql in its SQL editor,
// then put these two values in a file called .env.local in the project folder:
//   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
//   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
// Both are safe to be public: the database rules in setup.sql only let the logged-in admin change anything.

import type { StyleKey } from "./content";
import type { SiteSettings } from "./siteSettings";

export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
export const isConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const BUCKET = "designs";
export const MAX_VIDEO_MB = 50; // Supabase free plan limit per file

export type Design = {
  id: string;
  title: string;
  placement: string;
  style: StyleKey;
  media_type: "image" | "video";
  media_url: string;
  storage_path: string;
  sort: number;
  created_at?: string;
};

/* ---------------- session ---------------- */
type Session = { access_token: string; refresh_token: string; expires_at: number; email: string };
const SESSION_KEY = "scotty-admin-session";

function saveSession(s: Session | null) {
  if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  else localStorage.removeItem(SESSION_KEY);
}

async function authRequest(path: string, body: object): Promise<Session> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error_description || data.msg || data.message || "Login failed");
  const s: Session = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
    email: data.user?.email || "",
  };
  saveSession(s);
  return s;
}

export const signIn = (email: string, password: string) => authRequest("token?grant_type=password", { email, password });

export function signOut() {
  saveSession(null);
}

/** Returns a valid session (refreshing it if needed), or null if not logged in. */
export async function getSession(): Promise<Session | null> {
  const raw = typeof window !== "undefined" ? localStorage.getItem(SESSION_KEY) : null;
  if (!raw) return null;
  const s = JSON.parse(raw) as Session;
  if (s.expires_at - 60 > Date.now() / 1000) return s;
  try {
    return await authRequest("token?grant_type=refresh_token", { refresh_token: s.refresh_token });
  } catch {
    saveSession(null);
    return null;
  }
}

async function authHeaders() {
  const s = await getSession();
  if (!s) throw new Error("Your login has expired. Please log in again.");
  return { apikey: SUPABASE_KEY, Authorization: `Bearer ${s.access_token}` };
}

/* ---------------- designs table ---------------- */
export async function listDesigns(): Promise<Design[]> {
  // Only the apikey header: newer Supabase keys (sb_publishable_...) are not JWTs and are refused as a Bearer token.
  const res = await fetch(`${SUPABASE_URL}/rest/v1/designs?select=*&order=sort.asc,created_at.desc`, {
    headers: { apikey: SUPABASE_KEY },
    cache: "no-store",
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    const msg: string = data?.message || data?.msg || `error ${res.status}`;
    if (/relation .*designs.* does not exist|Could not find the table/i.test(msg)) {
      throw new Error("Could not load designs: the database table is missing. Run supabase/setup.sql in the Supabase SQL Editor (see ADMIN-SETUP.md).");
    }
    throw new Error(`Could not load designs (${msg})`);
  }
  return res.json();
}

async function rest(method: string, query: string, body?: object) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/designs${query}`, {
    method,
    headers: { ...(await authHeaders()), "Content-Type": "application/json", Prefer: "return=representation" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || "Could not save the change");
  return data;
}

export const insertDesign = (d: Omit<Design, "id" | "created_at">) => rest("POST", "", d).then((r) => r[0] as Design);
export const updateDesign = (id: string, d: Partial<Design>) => rest("PATCH", `?id=eq.${id}`, d);
export const deleteDesignRow = (id: string) => rest("DELETE", `?id=eq.${id}`);

/* ---------------- storage ---------------- */
export const publicUrl = (path: string) => `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;

/** Uploads a file to the designs bucket, reporting progress from 0 to 1. */
export async function uploadFile(path: string, file: Blob, onProgress?: (p: number) => void): Promise<void> {
  const headers = await authHeaders();
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`);
    xhr.setRequestHeader("apikey", headers.apikey);
    xhr.setRequestHeader("Authorization", headers.Authorization);
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.setRequestHeader("cache-control", "max-age=31536000");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else {
        let msg = "Upload failed";
        try { msg = JSON.parse(xhr.responseText).message || msg; } catch {}
        reject(new Error(msg));
      }
    };
    xhr.onerror = () => reject(new Error("Upload failed. Check your internet connection."));
    xhr.send(file);
  });
}

export async function deleteFile(path: string) {
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}`, {
    method: "DELETE",
    headers: { ...(await authHeaders()), "Content-Type": "application/json" },
    body: JSON.stringify({ prefixes: [path] }),
  });
  if (!res.ok) throw new Error("Could not delete the file");
}

/** Shrinks a photo to at most 1600px on its long side as a JPEG, so the site stays fast. */
export async function compressImage(file: File, max = 1600, quality = 0.85): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
  return blob && blob.size < file.size ? blob : file;
}

/* ---------------- site settings (one row, key = "site") ---------------- */
export async function getSettings(): Promise<Partial<SiteSettings> | null> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/site_settings?key=eq.site&select=value`, { headers: { apikey: SUPABASE_KEY }, cache: "no-store" });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    const msg: string = data?.message || `error ${res.status}`;
    if (/site_settings|does not exist|Could not find the table/i.test(msg)) throw new Error("SETTINGS_TABLE_MISSING");
    throw new Error(msg);
  }
  const rows = await res.json();
  return rows[0]?.value ?? null;
}

export async function saveSettings(value: SiteSettings) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/site_settings`, {
    method: "POST",
    headers: { ...(await authHeaders()), "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ key: "site", value, updated_at: new Date().toISOString() }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.message ? `Could not save (${data.message})` : "Could not save the settings");
  }
}

/* ---------------- first-time password, forgot password ---------------- */
const adminUrl = () => `${window.location.origin}/admin/`;

/** Creates a login for an invited email. Returns "in" when signed in straight away, "confirm" when Supabase emails a confirmation link first. */
export async function signUp(email: string, password: string): Promise<"in" | "confirm"> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/signup?redirect_to=${encodeURIComponent(adminUrl())}`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error_description || data.msg || data.message || "Could not create your password");
  if (!data.access_token) return "confirm";
  saveSession({
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
    email: data.user?.email || email,
  });
  return "in";
}

/** Emails a "reset your password" link that comes back to /admin. */
export async function requestPasswordReset(email: string) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/recover?redirect_to=${encodeURIComponent(adminUrl())}`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error_description || data.msg || data.message || "Could not send the email");
  }
}

/** Signs in from a link in a Supabase email (#access_token=...). Returns the link type, e.g. "recovery". */
export async function sessionFromUrl(): Promise<{ type: string } | { error: string } | null> {
  const h = new URLSearchParams(window.location.hash.slice(1));
  const clear = () => history.replaceState(null, "", window.location.pathname + window.location.search);
  if (h.get("error_description")) { clear(); return { error: h.get("error_description")!.replace(/\+/g, " ") }; }
  const token = h.get("access_token");
  if (!token) return null;
  clear();
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` } });
  if (!res.ok) return { error: "That link has expired. Please ask for a new one." };
  const user = await res.json();
  saveSession({
    access_token: token,
    refresh_token: h.get("refresh_token") || "",
    expires_at: Number(h.get("expires_at")) || Math.floor(Date.now() / 1000) + Number(h.get("expires_in") || 3600),
    email: user.email || "",
  });
  return { type: h.get("type") || "" };
}

export async function setPassword(password: string) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: "PUT",
    headers: { ...(await authHeaders()), "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error_description || data.msg || data.message || "Could not save your password");
  }
}

/* ---------------- team ---------------- */
export type Role = "owner" | "editor";
export type Member = { email: string; role: Role; added_at: string; joined: boolean; last_sign_in_at: string | null };

/** Thrown when the team part of setup.sql hasn't been run yet. */
export const TEAM_SETUP_MISSING = "TEAM_SETUP_MISSING";

async function rpc<T>(name: string, args: object = {}, signedIn = true): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { ...(signedIn ? await authHeaders() : { apikey: SUPABASE_KEY }), "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg: string = data?.message || `error ${res.status}`;
    if (res.status === 404 || /Could not find the function|does not exist/i.test(msg)) throw new Error(TEAM_SETUP_MISSING);
    throw new Error(msg);
  }
  return data as T;
}

/** The signed-in person's role, or null if their email isn't on the team. */
export const myRole = () => rpc<Role | null>("my_role");
/** Whether an email has been added to the team (used before creating a password). */
export const isInvited = (email: string) => rpc<boolean>("is_invited", { check_email: email }, false);
export const listTeam = () => rpc<Member[]>("team_members");

async function adminsRest(method: string, query: string, body?: object) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/admins${query}`, {
    method,
    headers: { ...(await authHeaders()), "Content-Type": "application/json", Prefer: "return=representation" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  // The database silently skips rows a person isn't allowed to change, so an empty result means "not allowed".
  if (res.ok && method !== "POST" && Array.isArray(data) && data.length === 0) throw new Error("Only an owner can change the team, and you can't change your own role.");
  if (!res.ok) {
    const msg: string = data?.message || "";
    if (/duplicate key/i.test(msg)) throw new Error("That email is already on the team.");
    if (/row-level security|permission denied/i.test(msg)) throw new Error("Only an owner can change the team.");
    throw new Error(msg || "Could not save the change");
  }
}

export const addMember = (email: string, role: Role) => adminsRest("POST", "", { email: email.trim().toLowerCase(), role });
export const updateMember = (email: string, role: Role) => adminsRest("PATCH", `?email=eq.${encodeURIComponent(email)}`, { role });
export const removeMember = (email: string) => adminsRest("DELETE", `?email=eq.${encodeURIComponent(email)}`);
