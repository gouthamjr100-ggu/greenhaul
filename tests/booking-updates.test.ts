import test from "node:test";
import assert from "node:assert/strict";

import { prepareBookingUpdate } from "../lib/booking-updates.ts";
import type { BookingRecord } from "../lib/booking-model.ts";

function buildBooking(overrides: Partial<BookingRecord> = {}): BookingRecord {
  return {
    id: "GH-100001",
    pickupAddress: "20 W 5th St, Tempe, AZ",
    dropoffAddress: "200 S Mill Ave, Tempe, AZ",
    loadSize: "medium",
    loadingHelp: false,
    timing: "today",
    notes: "",
    status: "submitted",
    assignedDriverId: null,
    assignedDriverName: null,
    estimatedPriceCents: 7600,
    createdAt: "2026-04-21T22:00:00.000Z",
    updatedAt: "2026-04-21T22:00:00.000Z",
    ...overrides,
  };
}

test("booking requires driver assignment before moving forward", () => {
  assert.throws(
    () => prepareBookingUpdate(buildBooking(), { status: "assigned" }),
    /Assigned driver is required/,
  );
});

test("booking moves through the admin and driver lifecycle", () => {
  const assigned = prepareBookingUpdate(buildBooking(), {
    status: "assigned",
    assignedDriverId: "usr_driver_demo",
    assignedDriverName: "Dan Morales",
  });

  assert.equal(assigned.status, "assigned");
  assert.equal(assigned.assignedDriverId, "usr_driver_demo");
  assert.equal(assigned.assignedDriverName, "Dan Morales");

  const inProgress = prepareBookingUpdate(
    buildBooking({
      status: "assigned",
      assignedDriverId: "usr_driver_demo",
      assignedDriverName: "Dan Morales",
    }),
    { status: "in_progress" },
  );

  assert.equal(inProgress.status, "in_progress");
  assert.equal(inProgress.assignedDriverId, "usr_driver_demo");

  const delivered = prepareBookingUpdate(
    buildBooking({
      status: "in_progress",
      assignedDriverId: "usr_driver_demo",
      assignedDriverName: "Dan Morales",
    }),
    { status: "delivered" },
  );

  assert.equal(delivered.status, "delivered");
});

test("delivered bookings cannot move backward", () => {
  assert.throws(
    () =>
      prepareBookingUpdate(
        buildBooking({
          status: "delivered",
          assignedDriverId: "usr_driver_demo",
          assignedDriverName: "Dan Morales",
        }),
        { status: "assigned" },
      ),
    /Delivered bookings cannot be moved backward|Cannot move booking/,
  );
});
