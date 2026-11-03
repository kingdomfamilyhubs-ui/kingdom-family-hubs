
import { adminDb } from "@/lib/firebase/admin";
import type { MinistryId, Permission } from "./types";

export async function requirePermission({
  uid,
  churchId,
  ministryId,
  permission,
}: {
  uid: string;
  churchId: string;
  ministryId: MinistryId;
  permission: Permission;
}) {
  // Check for global admin emails first for simulation/dev ease
  const ADMIN_EMAILS = ['kingdomfamilyhubs@gmail.com', 'josephtryson@gmail.com'];
  
  const user = await adminDb.collection('users').doc(uid).get();
  const userData = user.data();

  if (userData?.email && ADMIN_EMAILS.includes(userData.email)) {
     return true;
  }

  const assignments = await adminDb
    .collection(`churches/${churchId}/roleAssignments`)
    .where("uid", "==", uid)
    .where("active", "==", true)
    .get();

  const matching = assignments.docs.filter(
    (doc) => {
      const data = doc.data();

      return (
        data.ministryId === ministryId ||
        data.scope === "church"
      );
    }
  );

  if (!matching.length) {
    throw new Error("FORBIDDEN");
  }

  const allowed = matching.some((doc) => {
    const data = doc.data();

    return hasPermission(
      data.role,
      permission
    );
  });

  if (!allowed) {
    throw new Error("FORBIDDEN");
  }

  return true;
}

function hasPermission(
  role: string,
  permission: Permission
): boolean {
  const permissions: Record<string, Permission[]> = {
    church_admin: [
      "ministry.view",
      "members.view",
      "members.create",
      "members.update",
      "groups.manage",
      "attendance.manage",
      "events.manage",
      "reports.view",
      "roles.manage",
    ],

    ministry_director: [
      "ministry.view",
      "members.view",
      "members.create",
      "members.update",
      "groups.manage",
      "attendance.manage",
      "events.manage",
      "reports.view",
    ],

    coordinator: [
      "ministry.view",
      "members.view",
      "members.create",
      "members.update",
      "groups.manage",
      "attendance.manage",
      "events.manage",
    ],

    leader: [
      "ministry.view",
      "members.view",
      "attendance.manage",
    ],

    teacher: [
      "ministry.view",
      "attendance.manage",
    ],
  };

  return permissions[role]?.includes(permission) ?? false;
}
