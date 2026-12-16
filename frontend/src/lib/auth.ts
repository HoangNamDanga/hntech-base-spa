import { getStoredAccessToken } from "@/services/apiClient";

export interface DecodedJwtPayload {
  sub?: string;
  name?: string;
  role?: string | string[];
  roles?: string | string[];
  exp?: number;
}

export function decodeJwtPayload(token: string): DecodedJwtPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "=",
    );
    const jsonPayload = decodeURIComponent(
      atob(padded)
        .split("")
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join(""),
    );

    return JSON.parse(jsonPayload) as DecodedJwtPayload;
  } catch {
    return null;
  }
}

export function getUserRoles(responseRole?: string | string[]): string[] {
  const roles = new Set<string>();

  const appendRole = (val?: string | string[]) => {
    if (!val) return;
    if (Array.isArray(val)) {
      val.forEach((r) => r && roles.add(String(r)));
    } else {
      roles.add(String(val));
    }
  };

  appendRole(responseRole);

  const token = getStoredAccessToken();
  if (token) {
    const payload = decodeJwtPayload(token);
    appendRole(payload?.role);
    appendRole(payload?.roles);
  }

  return Array.from(roles);
}

export function isAdminUser(responseRole?: string | string[]): boolean {
  const roles = getUserRoles(responseRole).map((r) => r.toLowerCase());
  return roles.includes("admin") || roles.includes("superadmin");
}
