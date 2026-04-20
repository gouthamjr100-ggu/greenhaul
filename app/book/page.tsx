"use client";

import { useState } from "react";

const steps = ["Addresses", "Load", "Timing", "Review"] as const;

const loadSizes = [
  { value: "small", label: "Small", note: "Boxes or loose bags" },
  { value: "medium", label: "Medium", note: "One room or appliances" },
  { value: "large", label: "Large", note: "Furniture-heavy move" },
];

export default function BookingPage() {
  const [step, setStep] = useState(0);
  const [size, setSize] = useState("medium");
  const [timing, setTiming] = useState("today");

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

          {step === 0 ? (
            <div className="form-section">
              <label>
                Pickup address
                <input placeholder="123 E University Dr, Tempe, AZ" />
              </label>
              <label>
                Drop-off address
                <input placeholder="Apartment, warehouse, or restaurant" />
              </label>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="form-section">
              <p className="field-label">Load size</p>
              <div className="option-grid">
                {loadSizes.map((option) => (
                  <button
                    className={
                      option.value === size ? "option-card active" : "option-card"
                    }
                    key={option.value}
                    onClick={() => setSize(option.value)}
                    type="button"
                  >
                    <strong>{option.label}</strong>
                    <span>{option.note}</span>
                  </button>
                ))}
              </div>

              <label>
                Loading help needed
                <select defaultValue="yes">
                  <option value="yes">Yes, need lift help</option>
                  <option value="no">No, staff will load</option>
                </select>
              </label>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="form-section">
              <p className="field-label">When do you need it?</p>
              <div className="option-grid">
                {[
                  ["now", "Now", "Dispatch in next 15 minutes"],
                  ["today", "Today", "2-hour delivery window"],
                  ["tomorrow", "Tomorrow", "Cheapest scheduled option"],
                ].map(([value, title, note]) => (
                  <button
                    className={
                      value === timing ? "option-card active" : "option-card"
                    }
                    key={value}
                    onClick={() => setTiming(value)}
                    type="button"
                  >
                    <strong>{title}</strong>
                    <span>{note}</span>
                  </button>
                ))}
              </div>
              <label>
                Special notes
                <textarea
                  placeholder="Couch on first floor, apartment has one flight of stairs."
                  rows={4}
                />
              </label>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="form-section">
              <div className="summary-card">
                <div>
                  <span>Route</span>
                  <strong>Tempe pickup to Chandler drop-off</strong>
                </div>
                <div>
                  <span>Load</span>
                  <strong>Medium with loading help</strong>
                </div>
                <div>
                  <span>Window</span>
                  <strong>Today, 2-hour window</strong>
                </div>
                <div>
                  <span>Estimated price</span>
                  <strong>$88 upfront</strong>
                </div>
              </div>
            </div>
          ) : null}

          <div className="form-actions">
            <button
              className="button button-secondary"
              disabled={step === 0}
              onClick={() => setStep((current) => Math.max(0, current - 1))}
              type="button"
            >
              Back
            </button>
            <button
              className="button button-primary"
              onClick={() =>
                setStep((current) => Math.min(steps.length - 1, current + 1))
              }
              type="button"
            >
              {step === steps.length - 1 ? "Submit booking" : "Continue"}
            </button>
          </div>
        </div>

        <aside className="side-panel">
          <div className="panel-kicker">POC notes</div>
          <ul className="bullet-list">
            <li>Upfront pricing instead of hidden hourly math.</li>
            <li>Structured intake instead of chat-led booking.</li>
            <li>Built to support manual assignment first.</li>
          </ul>
        </aside>
      </section>
    </main>
  );
}
