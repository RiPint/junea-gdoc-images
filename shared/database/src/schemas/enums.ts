import { pgEnum } from "drizzle-orm/pg-core";

export const attendanceStatusEnum = pgEnum("attendance_status", [
  "created",
  "rsvp_sent_sms",
  "rsvp_sent_email",
  "seen",
  "rsvp_declined",
  "rsvp_accepted",
  "guest_cancelled",
  "admin_cancelled",
]);

// Export type for attendance status
export type AttendanceStatus = typeof attendanceStatusEnum.enumValues[number];

export const weddingStatusEnum = pgEnum("wedding_status", [
  "active",
  "suspended",
]);

export type WeddingStatus = typeof weddingStatusEnum.enumValues[number];

