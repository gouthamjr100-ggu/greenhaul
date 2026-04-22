"use client";

import { useState } from "react";

import { formatCents, getStatusLabel } from "@/lib/booking-model";
import type { BookingRecord } from "@/lib/booking-model";
import type { SessionUser } from "@/lib/auth";

type AdminDispatchBoardProps = {
  bookings: BookingRecord[];
  drivers: SessionUser[];
};

function getDriverSelection(
  bookings: BookingRecord[],
  drivers: SessionUser[],
) {
  return Object.fromEntries(
    bookings.map((booking) => [
      booking.id,
      booking.assignedDriverId ?? drivers[0]?.id ?? "",
    ]),
  );
}

export function AdminDispatchBoard({
  bookings,
  drivers,
}: AdminDispatchBoardProps) {
  const [queue, setQueue] = useState(bookings);
  const [driverSelections, setDriverSelections] = useState(() =>
    getDriverSelection(bookings, drivers),
  );
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function patchBooking(
    bookingId: string,
    payload: Record<string, string | null>,
  ) {
    setActiveBookingId(bookingId);
    setError(null);

    const response = await fetch("/api/bookings", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: bookingId,
        ...payload,
      }),
    });

    const data = (await response.json()) as
      | { booking: BookingRecord }
      | { error: string };

    if (!response.ok || !("booking" in data)) {
      throw new Error("error" in data ? data.error : "Unable to update booking.");
    }

    setQueue((current) =>
      current.map((booking) =>
        booking.id === bookingId ? data.booking : booking,
      ),
    );
  }

  async function handleAssign(booking: BookingRecord) {
    const selectedDriverId = driverSelections[booking.id];
    const selectedDriver = drivers.find((driver) => driver.id === selectedDriverId);

    if (!selectedDriver) {
      setError("Choose a driver before assigning this booking.");
      return;
    }

    try {
      await patchBooking(booking.id, {
        status: "assigned",
        assignedDriverId: selectedDriver.id,
        assignedDriverName: selectedDriver.name,
      });
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Unable to assign booking.");
    } finally {
      setActiveBookingId(null);
    }
  }

  async function handleStatusAdvance(booking: BookingRecord, nextStatus: string) {
    try {
      await patchBooking(booking.id, { status: nextStatus });
    } catch (nextError) {
      setError(
        nextError instanceof Error ? nextError.message : "Unable to update booking status.",
      );
    } finally {
      setActiveBookingId(null);
    }
  }

  const awaitingDispatch = queue.filter((booking) => booking.status === "submitted");
  const activeTrips = queue.filter((booking) => booking.status !== "delivered");
  const assignedCounts = queue.reduce<Record<string, number>>((counts, booking) => {
    if (
      booking.assignedDriverId &&
      booking.status !== "delivered"
    ) {
      counts[booking.assignedDriverId] = (counts[booking.assignedDriverId] ?? 0) + 1;
    }

    return counts;
  }, {});

  return (
    <section className="admin-grid">
      <div className="list-card">
        <div className="list-card-header">
          <div>
            <h2>Booking queue</h2>
            <p className="card-subtitle">
              Manually assign each job, then move it through the live delivery loop.
            </p>
          </div>
          <span>{queue.length} total</span>
        </div>

        <div className="stat-grid compact-stats">
          <article className="stat-card">
            <span>Awaiting dispatch</span>
            <strong>{awaitingDispatch.length}</strong>
          </article>
          <article className="stat-card">
            <span>Active trips</span>
            <strong>{activeTrips.length}</strong>
          </article>
        </div>

        {error ? <p className="error-text">{error}</p> : null}

        <div className="job-list">
          {queue.length === 0 ? (
            <article className="empty-card">
              <strong>No live bookings yet</strong>
              <p>New customer submissions will land here for manual dispatch.</p>
            </article>
          ) : (
            queue.map((booking) => {
              const nextActionLabel =
                booking.status === "assigned"
                  ? "Mark in progress"
                  : booking.status === "in_progress"
                    ? "Mark delivered"
                    : null;
              const nextActionStatus =
                booking.status === "assigned"
                  ? "in_progress"
                  : booking.status === "in_progress"
                    ? "delivered"
                    : null;

              return (
                <article className="job-card job-card-expanded" key={booking.id}>
                  <div className="job-card-top">
                    <div className="job-meta">
                      <span>{booking.id}</span>
                      <strong>
                        {booking.pickupAddress} to {booking.dropoffAddress}
                      </strong>
                      <p>
                        {booking.loadSize} load • {booking.timing} dispatch •{" "}
                        {booking.loadingHelp ? "loading help needed" : "driver-only lift"}
                      </p>
                    </div>

                    <div className="job-side">
                      <span className={`status-badge status-${booking.status}`}>
                        {getStatusLabel(booking.status)}
                      </span>
                      <strong>{formatCents(booking.estimatedPriceCents)}</strong>
                    </div>
                  </div>

                  <div className="job-actions">
                    <p className="muted-note">
                      {booking.assignedDriverName
                        ? `Assigned to ${booking.assignedDriverName}`
                        : "Waiting for driver assignment"}
                    </p>

                    {booking.status === "submitted" ? (
                      <div className="inline-form">
                        <select
                          aria-label={`Assign driver for ${booking.id}`}
                          value={driverSelections[booking.id] ?? ""}
                          onChange={(event) =>
                            setDriverSelections((current) => ({
                              ...current,
                              [booking.id]: event.target.value,
                            }))
                          }
                        >
                          {drivers.map((driver) => (
                            <option key={driver.id} value={driver.id}>
                              {driver.name}
                            </option>
                          ))}
                        </select>
                        <button
                          className="button button-primary button-compact"
                          onClick={() => handleAssign(booking)}
                          disabled={activeBookingId === booking.id || drivers.length === 0}
                          type="button"
                        >
                          {activeBookingId === booking.id ? "Assigning..." : "Assign driver"}
                        </button>
                      </div>
                    ) : null}

                    {nextActionLabel && nextActionStatus ? (
                      <button
                        className="button button-secondary button-compact"
                        onClick={() => handleStatusAdvance(booking, nextActionStatus)}
                        disabled={activeBookingId === booking.id}
                        type="button"
                      >
                        {activeBookingId === booking.id ? "Saving..." : nextActionLabel}
                      </button>
                    ) : null}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      <div className="list-card">
        <div className="list-card-header">
          <div>
            <h2>Driver roster</h2>
            <p className="card-subtitle">Keep this manual while the supply side is still thin.</p>
          </div>
          <span>{drivers.length} drivers</span>
        </div>

        <div className="job-list">
          {drivers.map((driver) => {
            const activeCount = assignedCounts[driver.id] ?? 0;

            return (
              <article className="job-card" key={driver.id}>
                <div>
                  <span>{driver.email}</span>
                  <strong>{driver.name}</strong>
                </div>
                <div>
                  <span>{activeCount === 0 ? "Availability" : "Live jobs"}</span>
                  <strong>{activeCount === 0 ? "Available now" : `${activeCount} active`}</strong>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
