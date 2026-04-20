"use client";

import { useState } from "react";

import {
  BookingFormInput,
  formatCents,
  getBookingEstimate,
  getLoadSizeMeta,
  getTimingMeta,
  loadSizes,
  timingOptions,
} from "@/lib/booking-model";

const steps = ["Addresses", "Load", "Timing", "Review"] as const;

const initialFormState: BookingFormInput = {
  pickupAddress: "",
  dropoffAddress: "",
  loadSize: "medium",
  loadingHelp: true,
  timing: "today",
  notes: "",
};

export default function BookingPage() {
  const [step, setStep] = useState(0);
  const [formState, setFormState] = useState<BookingFormInput>(initialFormState);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<null | {
    id: string;
    estimatedPrice: string;
  }>(null);

  const estimatedPrice = formatCents(getBookingEstimate(formState));
  const loadLabel = getLoadSizeMeta(formState.loadSize).label;
  const timingLabel = getTimingMeta(formState.timing).label;

  const canAdvance =
    (step === 0 &&
      formState.pickupAddress.trim().length > 0 &&
      formState.dropoffAddress.trim().length > 0) ||
    step === 1 ||
    step === 2 ||
    step === 3;

  async function submitBooking() {
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formState),
      });

      if (!response.ok) {
        throw new Error("Booking request failed.");
      }

      const payload = (await response.json()) as {
        booking: {
          id: string;
          estimatedPriceCents: number;
        };
      };

      setConfirmation({
        id: payload.booking.id,
        estimatedPrice: formatCents(payload.booking.estimatedPriceCents),
      });
    } catch {
      setError("We could not save this booking yet. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="workspace-shell">
      <header className="workspace-header">
        <div>
          <span className="eyebrow">Customer flow</span>
          <h1>Book a truck-based move or delivery</h1>
        </div>
        <p>
          This is the first POC booking flow: clear inputs, direct pricing
          expectations, and no inflated feature claims.
        </p>
      </header>

      <section className="workspace-grid">
        <div className="form-card">
          <div className="step-strip">
            {steps.map((label, index) => (
              <div
                key={label}
                className={index === step ? "step-chip active" : "step-chip"}
              >
                {label}
              </div>
            ))}
          </div>

          {confirmation ? (
            <div className="success-card">
              <span className="panel-kicker">Booking submitted</span>
              <h2>{confirmation.id}</h2>
              <p>
                Your booking is in the dispatch queue with an upfront estimate of{" "}
                {confirmation.estimatedPrice}. The admin console will now pick it up.
              </p>
              <div className="form-actions">
                <button
                  className="button button-secondary"
                  onClick={() => {
                    setConfirmation(null);
                    setFormState(initialFormState);
                    setStep(0);
                  }}
                  type="button"
                >
                  Create another booking
                </button>
              </div>
            </div>
          ) : null}

          {!confirmation && step === 0 ? (
            <div className="form-section">
              <label>
                Pickup address
                <input
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      pickupAddress: event.target.value,
                    }))
                  }
                  placeholder="123 E University Dr, Tempe, AZ"
                  value={formState.pickupAddress}
                />
              </label>
              <label>
                Drop-off address
                <input
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      dropoffAddress: event.target.value,
                    }))
                  }
                  placeholder="Apartment, warehouse, or restaurant"
                  value={formState.dropoffAddress}
                />
              </label>
            </div>
          ) : null}

          {!confirmation && step === 1 ? (
            <div className="form-section">
              <p className="field-label">Load size</p>
              <div className="option-grid">
                {loadSizes.map((option) => (
                  <button
                    className={
                      option.value === formState.loadSize
                        ? "option-card active"
                        : "option-card"
                    }
                    key={option.value}
                    onClick={() =>
                      setFormState((current) => ({
                        ...current,
                        loadSize: option.value,
                      }))
                    }
                    type="button"
                  >
                    <strong>{option.label}</strong>
                    <span>{option.note}</span>
                  </button>
                ))}
              </div>

              <label>
                Loading help needed
                <select
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      loadingHelp: event.target.value === "yes",
                    }))
                  }
                  value={formState.loadingHelp ? "yes" : "no"}
                >
                  <option value="yes">Yes, need lift help</option>
                  <option value="no">No, staff will load</option>
                </select>
              </label>
            </div>
          ) : null}

          {!confirmation && step === 2 ? (
            <div className="form-section">
              <p className="field-label">When do you need it?</p>
              <div className="option-grid">
                {timingOptions.map((option) => (
                  <button
                    className={
                      option.value === formState.timing
                        ? "option-card active"
                        : "option-card"
                    }
                    key={option.value}
                    onClick={() =>
                      setFormState((current) => ({
                        ...current,
                        timing: option.value,
                      }))
                    }
                    type="button"
                  >
                    <strong>{option.label}</strong>
                    <span>{option.note}</span>
                  </button>
                ))}
              </div>
              <label>
                Special notes
                <textarea
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      notes: event.target.value,
                    }))
                  }
                  placeholder="Couch on first floor, apartment has one flight of stairs."
                  rows={4}
                  value={formState.notes}
                />
              </label>
            </div>
          ) : null}

          {!confirmation && step === 3 ? (
            <div className="form-section">
              <div className="summary-card">
                <div>
                  <span>Route</span>
                  <strong>
                    {formState.pickupAddress || "Pickup address"} to{" "}
                    {formState.dropoffAddress || "Drop-off address"}
                  </strong>
                </div>
                <div>
                  <span>Load</span>
                  <strong>
                    {loadLabel}
                    {formState.loadingHelp ? " with loading help" : " without loading help"}
                  </strong>
                </div>
                <div>
                  <span>Window</span>
                  <strong>{timingLabel}</strong>
                </div>
                <div>
                  <span>Estimated price</span>
                  <strong>{estimatedPrice} upfront</strong>
                </div>
              </div>
            </div>
          ) : null}

          {!confirmation ? (
            <>
              {error ? <p className="error-text">{error}</p> : null}
              <div className="form-actions">
                <button
                  className="button button-secondary"
                  disabled={step === 0 || isSubmitting}
                  onClick={() => setStep((current) => Math.max(0, current - 1))}
                  type="button"
                >
                  Back
                </button>
                <button
                  className="button button-primary"
                  disabled={!canAdvance || isSubmitting}
                  onClick={() => {
                    if (step === steps.length - 1) {
                      void submitBooking();
                      return;
                    }

                    setStep((current) => Math.min(steps.length - 1, current + 1));
                  }}
                  type="button"
                >
                  {step === steps.length - 1
                    ? isSubmitting
                      ? "Submitting..."
                      : "Submit booking"
                    : "Continue"}
                </button>
              </div>
            </>
          ) : null}
        </div>

        <aside className="side-panel">
          <div className="panel-kicker">POC notes</div>
          <ul className="bullet-list">
            <li>Upfront pricing instead of hidden hourly math.</li>
            <li>Structured intake instead of chat-led booking.</li>
            <li>Built to support manual assignment first.</li>
            <li>Bookings now persist locally and appear in the admin queue.</li>
          </ul>
        </aside>
      </section>
    </main>
  );
}
