import { NextResponse } from "next/server";

import {
  BookingFormInput,
  loadSizes,
  timingOptions,
} from "@/lib/booking-model";
import { createBooking, listBookings } from "@/lib/bookings-store";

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

export async function GET() {
  const bookings = await listBookings();
  return NextResponse.json({ bookings });
}

export async function POST(request: Request) {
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
