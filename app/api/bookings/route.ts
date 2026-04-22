import { NextResponse } from "next/server";

import { getCurrentSessionUser } from "@/lib/auth";
import {
  BookingFormInput,
  bookingStatuses,
  loadSizes,
  timingOptions,
} from "@/lib/booking-model";
import { createBooking, listBookings, updateBooking } from "@/lib/bookings-store";
import type { BookingStatus } from "@/lib/booking-model";
import type { BookingUpdateInput } from "@/lib/booking-updates";

function isLoadSize(value: string): value is BookingFormInput["loadSize"] {
  return loadSizes.some((option) => option.value === value);
}

function isTiming(value: string): value is BookingFormInput["timing"] {
  return timingOptions.some((option) => option.value === value);
}

function normalizeBookingInput(payload: unknown): BookingFormInput | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const candidate = payload as Record<string, unknown>;
  const pickupAddress = typeof candidate.pickupAddress === "string" ? candidate.pickupAddress.trim() : "";
  const dropoffAddress = typeof candidate.dropoffAddress === "string" ? candidate.dropoffAddress.trim() : "";
  const notes = typeof candidate.notes === "string" ? candidate.notes.trim() : "";
  const loadSize = typeof candidate.loadSize === "string" && isLoadSize(candidate.loadSize) ? candidate.loadSize : null;
  const timing = typeof candidate.timing === "string" && isTiming(candidate.timing) ? candidate.timing : null;
  const loadingHelp = Boolean(candidate.loadingHelp);

  if (!pickupAddress || !dropoffAddress || !loadSize || !timing) {
    return null;
  }

  return {
    pickupAddress,
    dropoffAddress,
    loadSize,
    loadingHelp,
    timing,
    notes,
  };
}

function normalizeBookingUpdate(payload: unknown): (BookingUpdateInput & { id: string }) | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const candidate = payload as Record<string, unknown>;
  const id = typeof candidate.id === "string" ? candidate.id.trim() : "";

  if (!id) {
    return null;
  }

  const update: BookingUpdateInput & { id: string } = { id };

  if (candidate.status !== undefined) {
    if (
      typeof candidate.status !== "string" ||
      !bookingStatuses.includes(candidate.status as (typeof bookingStatuses)[number])
    ) {
      return null;
    }

    update.status = candidate.status as BookingStatus;
  }

  if (candidate.assignedDriverId !== undefined) {
    if (
      candidate.assignedDriverId !== null &&
      typeof candidate.assignedDriverId !== "string"
    ) {
      return null;
    }

    update.assignedDriverId = candidate.assignedDriverId?.toString().trim() || null;
  }

  if (candidate.assignedDriverName !== undefined) {
    if (
      candidate.assignedDriverName !== null &&
      typeof candidate.assignedDriverName !== "string"
    ) {
      return null;
    }

    update.assignedDriverName = candidate.assignedDriverName?.toString().trim() || null;
  }

  return update;
}

export async function GET() {
  const bookings = await listBookings();
  return NextResponse.json({ bookings });
}

export async function POST(request: Request) {
  const user = await getCurrentSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  if (user.role !== "customer") {
    return NextResponse.json(
      { error: "Only customer accounts can create bookings." },
      { status: 403 },
    );
  }

  const payload = await request.json();
  const input = normalizeBookingInput(payload);

  if (!input) {
    return NextResponse.json(
      { error: "Missing or invalid booking fields." },
      { status: 400 },
    );
  }

  const booking = await createBooking(input);

  return NextResponse.json({ booking }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getCurrentSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const payload = await request.json();
  const input = normalizeBookingUpdate(payload);

  if (!input) {
    return NextResponse.json(
      { error: "Missing or invalid booking update fields." },
      { status: 400 },
    );
  }

  if (!["admin", "driver"].includes(user.role)) {
    return NextResponse.json(
      { error: "Only admin and driver accounts can update bookings." },
      { status: 403 },
    );
  }

  try {
    const bookings = await listBookings();
    const current = bookings.find((booking) => booking.id === input.id);

    if (!current) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    if (user.role === "driver" && current.assignedDriverId !== user.id) {
      return NextResponse.json(
        { error: "Drivers can only update trips assigned to them." },
        { status: 403 },
      );
    }

    const booking = await updateBooking(input.id, input);
    return NextResponse.json({ booking });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update booking.";
    const status = message === "Booking not found." ? 404 : 400;

    return NextResponse.json({ error: message }, { status });
  }
}
