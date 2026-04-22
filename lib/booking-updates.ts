import { bookingStatuses } from "./booking-model.ts";
import type { BookingRecord, BookingStatus } from "./booking-model.ts";

export type BookingUpdateInput = {
  status?: BookingStatus;
  assignedDriverId?: string | null;
  assignedDriverName?: string | null;
};

function isBookingStatus(value: string): value is BookingStatus {
  return bookingStatuses.includes(value as BookingStatus);
}

export function prepareBookingUpdate(
  current: BookingRecord,
  input: BookingUpdateInput,
) {
  const nextStatus = input.status ?? current.status;
  const nextDriverId = input.assignedDriverId ?? current.assignedDriverId;
  const nextDriverName = input.assignedDriverName ?? current.assignedDriverName;

  if (!isBookingStatus(nextStatus)) {
    throw new Error("Invalid booking status.");
  }

  if (nextStatus !== "submitted" && (!nextDriverId || !nextDriverName)) {
    throw new Error("Assigned driver is required before moving this booking forward.");
  }

  if (current.status === "delivered" && nextStatus !== "delivered") {
    throw new Error("Delivered bookings cannot be moved backward.");
  }

  const allowedTransitions: Record<BookingStatus, BookingStatus[]> = {
    submitted: ["submitted", "assigned"],
    assigned: ["assigned", "in_progress", "delivered"],
    in_progress: ["in_progress", "delivered"],
    delivered: ["delivered"],
  };

  if (!allowedTransitions[current.status].includes(nextStatus)) {
    throw new Error(`Cannot move booking from ${current.status} to ${nextStatus}.`);
  }

  return {
    status: nextStatus,
    assignedDriverId: nextDriverId ?? null,
    assignedDriverName: nextDriverName ?? null,
  };
}
