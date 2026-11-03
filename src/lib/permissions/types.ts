
export type MinistryId = "adult" | "youth" | "kids";

export type MinistryRole =
  | "church_admin"
  | "ministry_director"
  | "coordinator"
  | "leader"
  | "teacher"
  | "member"
  | "parent"
  | "volunteer";

export type Permission =
  | "ministry.view"
  | "members.view"
  | "members.create"
  | "members.update"
  | "groups.manage"
  | "attendance.manage"
  | "events.manage"
  | "reports.view"
  | "safeguarding.view"
  | "safeguarding.manage"
  | "roles.manage";
