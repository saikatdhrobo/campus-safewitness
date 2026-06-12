import { Role } from "@prisma/client";

type Permission = "submit:report" | "view:all_reports" | "investigate:report" | "manage:users" | "view:audit_logs";

const rolePermissions: Record<Role, Permission[]> = {
  STUDENT: ["submit:report"],
  SECURITY_OFFICER: ["submit:report", "view:all_reports", "investigate:report"],
  PROCTOR: ["submit:report", "view:all_reports", "investigate:report", "manage:users", "view:audit_logs"],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return rolePermissions[role]?.includes(permission) ?? false;
}

export function assertPermission(role: Role, permission: Permission): void {
  if (!hasPermission(role, permission)) {
    throw new Error(`Forbidden: ${role} does not have "${permission}" permission`);
  }
}
