"use server";

import { revalidatePath } from "next/cache";
import {
  assignGuide as assignGuideQuery,
  setBookingStatus as setBookingStatusQuery,
  markGuideCompleted as markGuideCompletedQuery,
  setIssueStatus as setIssueStatusQuery,
  setGuideActive as setGuideActiveQuery,
} from "@/db/queries";

export async function assignGuideAction(bookingId: number, guideId: number | null) {
  await assignGuideQuery(bookingId, guideId);
  revalidatePath("/bookings/" + bookingId);
  revalidatePath("/bookings");
  revalidatePath("/");
}

export async function setBookingStatusAction(
  bookingId: number,
  status: "new" | "confirmed" | "assigned" | "completed" | "cancelled"
) {
  await setBookingStatusQuery(bookingId, status);
  revalidatePath("/bookings/" + bookingId);
  revalidatePath("/bookings");
  revalidatePath("/");
}

export async function markGuideCompletedAction(bookingId: number) {
  await markGuideCompletedQuery(bookingId);
  revalidatePath("/bookings/" + bookingId);
  revalidatePath("/bookings");
  revalidatePath("/guides");
  revalidatePath("/");
}

export async function setIssueStatusAction(
  issueId: number,
  status: "open" | "acknowledged" | "resolved"
) {
  await setIssueStatusQuery(issueId, status);
  revalidatePath("/issues");
  revalidatePath("/");
}

export async function setGuideActiveAction(guideId: number, active: boolean) {
  await setGuideActiveQuery(guideId, active);
  revalidatePath("/guides/" + guideId);
  revalidatePath("/guides");
  revalidatePath("/");
}
