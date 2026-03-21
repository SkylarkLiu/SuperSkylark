export const ROLE_LEVEL = {
  user: 0,
  admin: 1,
  super_admin: 2,
} as const;

export type AppRole = keyof typeof ROLE_LEVEL;

export const ROLE_PERMISSIONS = {
  user: [
    "articles.read",
    "comments.read",
    "comments.create",
  ],
  admin: [
    "articles.read",
    "articles.write",
    "comments.read",
    "comments.create",
    "comments.moderate",
    "dashboard.access",
  ],
  super_admin: [
    "dashboard.access",
    "settings.manage",
    "users.manage",
    "data.manage",
    "articles.read",
    "articles.write",
    "comments.read",
    "comments.create",
    "comments.moderate",
  ],
} as const satisfies Record<AppRole, readonly string[]>;

export function normalizeRole(value?: string | null): AppRole {
  if (value === "super_admin" || value === "admin" || value === "user") {
    return value;
  }

  return "user";
}

export function getPermissionsForRole(role?: string | null) {
  return [...ROLE_PERMISSIONS[normalizeRole(role)]];
}

export function hasMinimumRole(role: string | null | undefined, minimumRole: AppRole) {
  return ROLE_LEVEL[normalizeRole(role)] >= ROLE_LEVEL[minimumRole];
}

export function hasPermission(role: string | null | undefined, permission: string) {
  const normalizedRole = normalizeRole(role);

  if (normalizedRole === "super_admin") {
    return true;
  }

  return (ROLE_PERMISSIONS[normalizedRole] as readonly string[]).includes(permission);
}

export function canAccessAdmin(role?: string | null) {
  return hasMinimumRole(role, "admin");
}

export function canManageUsers(role?: string | null) {
  return hasPermission(role, "users.manage");
}

export function canManageSettings(role?: string | null) {
  return hasPermission(role, "settings.manage");
}

export function canManageAllData(role?: string | null) {
  return hasPermission(role, "data.manage");
}
