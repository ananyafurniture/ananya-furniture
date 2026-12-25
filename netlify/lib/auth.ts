import type { User } from "@netlify/identity";

// An account is an admin when it has the "admin" role in Netlify Identity, or
// when its confirmed email is listed in ADMIN_EMAIL (comma-separated).
export function isAdmin(user: User): boolean {
  if (user.roles?.includes("admin")) return true;
  if (!user.email || !user.confirmedAt) return false;
  const adminEmails = (Netlify.env.get("ADMIN_EMAIL") ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return adminEmails.includes(user.email.toLowerCase());
}
