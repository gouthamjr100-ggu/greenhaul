"use client";

import { useState } from "react";

import { formatCents, getDriverPayout, getStatusLabel } from "@/lib/booking-model";
import type { BookingRecord } from "@/lib/booking-model";
import type { SessionUser } from "@/lib/auth";

type DriverWorkspaceProps = {
  driver: SessionUser;
  bookings: BookingRecord[];
};

export function DriverWorkspace({ driver, bookings }: DriverWorkspaceProps) {
  const [jobs, setJobs] = useState(
    bookings.filter((booking) => booking.assignedDriverId === driver.id),
  );
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function patchBooking(bookingId: string, status: "in_progress" | "delivered") {
    setActiveBookingId(bookingId);
    setError(null);

    const response = await fetch("/api/bookings", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: bookingId,
        status,
      }),
    });

    const data = (await response.json()) as
      | { booking: BookingRecord }
      | { error: string };

    if (!response.ok || !("booking" in data)) {
      throw new Error("error" in data ? data.error : "Unable to update booking.");
    }

    setJobs((current) =>
      current.map((booking) =>
        booking.id === bookingId ? data.booking : booking,
      ),
    );
  }

  async function handleAdvance(bookingId: string, status: "in_progress" | "delivered") {
    try {
      await patchBooking(bookingId, status);
    } catch (nextError) {
      setError(
        nextError instanceof Error ? nextError.message : "Unable to update this trip.",
      );
    } finally {
      setActiveBookingId(null);
    }
  }

  const activeJobs = jobs.filter((booking) => booking.status !== "delivered");
  const deliveredJobs = jobs.filter((booking) => booking.status === "delivered");
  const deliveredPayout = deliveredJobs.reduce(
    (total, booking) => total + getDriverPayout(booking.estimatedPriceCents),
    0,
  );

  return (
    <section className="workspace-grid">
      <div className="panel-stack">
        <article className="dashboard-card accent-green">
          <span>Assigned jobs</span>
          <strong>{activeJobs.length}</strong>
          <p>Your mobile queue updates as dispatch moves jobs into your lane.</p>
        </article>

        <article className="dashboard-card">
          <span>Delivered payout</span>
          <strong>{formatCents(deliveredPayout)}</strong>
          <p>Driver payout is modeled as a simple 72% share in this POC.</p>
        </article>
      </div>

      <div className="list-card">
        <div className="list-card-header">
          <div>
            <h2>Your jobs</h2>
            <p className="card-subtitle">
              Start assigned trips, then close them out from the same screen.
            </p>
          </div>
          <span>{jobs.length} total</span>
        </div>

        {error ? <p className="error-text">{error}</p> : null}

        <div className="job-list">
          {jobs.length === 0 ? (
            <article className="empty-card">
              <strong>No assigned jobs yet</strong>
              <p>Once dispatch assigns work to you, it will show up here instantly.</p>
            </article>
          ) : (
            jobs.map((booking) => (
              <article className="job-card job-card-expanded" key={booking.id}>
                <div className="job-card-top">
                  <div className="job-meta">
                    <span>{booking.id}</span>
                    <strong>
                      {booking.pickupAddress} to {booking.dropoffAddress}
                    </strong>
                    <p>
                      {booking.loadSize} load • {booking.timing} dispatch •{" "}
                      {booking.loadingHelp ? "loading help included" : "solo carry okay"}
                    </p>
                  </div>

                  <div className="job-side">
                    <span className={`status-badge status-${booking.status}`}>
                      {getStatusLabel(booking.status)}
                    </span>
                    <strong>{formatCents(getDriverPayout(booking.estimatedPriceCents))}</strong>
                  </div>
                </div>

                <div className="job-actions">
                  <p className="muted-note">
                    Customer price {formatCents(booking.estimatedPriceCents)}
                  </p>

                  {booking.status === "assigned" ? (
                    <button
                      className="button button-primary button-compact"
                      onClick={() => handleAdvance(booking.id, "in_progress")}
                      disabled={activeBookingId === booking.id}
                      type="button"
                    >
                      {activeBookingId === booking.id ? "Starting..." : "Start trip"}
                    </button>
                  ) : null}

                  {booking.status === "in_progress" ? (
                    <button
                      className="button button-secondary button-compact"
                      onClick={() => handleAdvance(booking.id, "delivered")}
                      disabled={activeBookingId === booking.id}
                      type="button"
                    >
                      {activeBookingId === booking.id ? "Saving..." : "Mark delivered"}
                    </button>
                  ) : null}
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
