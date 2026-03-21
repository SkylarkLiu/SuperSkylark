import { auth } from "@/auth";
import { hasMinimumRole, hasPermission, normalizeRole, type AppRole } from "@/lib/auth/roles";

export async function getCurrentAccess() {
  const session = await auth();
  const role = normalizeRole(session?.user?.role);

  return {
    session,
    role,
    isAuthenticated: Boolean(session?.user),
    hasRole: (minimumRole: AppRole) => hasMinimumRole(role, minimumRole),
    can: (permission: string) => hasPermission(role, permission),
  };
}

export async function requireMinimumRole(minimumRole: AppRole) {
  const access = await getCurrentAccess();

  if (!access.isAuthenticated || !access.hasRole(minimumRole)) {
    throw new Error("FORBIDDEN");
  }

  return access;
}

export async function requirePermission(permission: string) {
  const access = await getCurrentAccess();

  if (!access.isAuthenticated || !access.can(permission)) {
    throw new Error("FORBIDDEN");
  }

  return access;
}
