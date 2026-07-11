export type Permission =
  | "dashboard"
  | "billing"
  | "products"
  | "customers"
  | "invoices"
  | "coupons"
  | "inventory"
  | "reports"
  | "settings"
  | "team";

export type Permissions = Record<Permission, boolean>;

export const ALL_PERMISSIONS: Permission[] = [
  "dashboard",
  "billing",
  "products",
  "customers",
  "invoices",
  "coupons",
  "inventory",
  "reports",
  "settings",
  "team",
];

export const STAFF_DEFAULT_PERMISSIONS: Permissions = {
  dashboard: false,
  billing: true,
  products: true,
  customers: true,
  invoices: true,
  coupons: false,
  inventory: true,
  reports: false,
  settings: false,
  team: false,
};

export const ADMIN_PERMISSIONS: Permissions = {
  dashboard: true,
  billing: true,
  products: true,
  customers: true,
  invoices: true,
  coupons: true,
  inventory: true,
  reports: true,
  settings: true,
  team: true,
};

/**
 * Get the effective permissions for a user based on their role and stored permissions.
 * Admins always get full access. Staff use their stored permissions or defaults.
 */
export function getEffectivePermissions(user: {
  role?: string | null;
  permissions?: Record<string, boolean> | null;
}): Permissions {
  if (user?.role === "admin") {
    return { ...ADMIN_PERMISSIONS };
  }
  // Staff: use stored permissions or fall back to defaults
  if (user?.permissions && typeof user.permissions === "object") {
    return {
      ...STAFF_DEFAULT_PERMISSIONS,
      ...user.permissions,
    };
  }
  return { ...STAFF_DEFAULT_PERMISSIONS };
}

/**
 * Check if a user can access a specific resource.
 */
export function canAccess(
  user: { role?: string | null; permissions?: Record<string, boolean> | null } | null | undefined,
  resource: Permission
): boolean {
  if (!user) return false;
  const perms = getEffectivePermissions(user);
  return perms[resource] === true;
}

/**
 * Default empty permissions JSON for new staff users.
 */
export function getDefaultStaffPermissionsJson(): string {
  return JSON.stringify(STAFF_DEFAULT_PERMISSIONS);
}
