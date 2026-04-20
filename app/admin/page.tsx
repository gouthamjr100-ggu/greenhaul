import { requireUser } from "@/lib/auth";
import { formatCents } from "@/lib/booking-model";
import { listBookings } from "@/lib/bookings-store";

const drivers = [
  { name: "Dan M.", vehicle: "Pickup", status: "Available in Tempe" },
  { name: "Valley Movers 2", vehicle: "Box truck", status: "Busy until 1 PM" },
  { name: "Rachel Fleet 1", vehicle: "Cargo truck", status: "Available in 20 min" },
];

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await requireUser(["admin"]);
  const bookings = await listBookings();

  return (
    <main className="workspace-shell">
      <header className="workspace-header">
        <div>
          <span className="eyebrow">Admin dispatch</span>
          <h1>{user.name}&apos;s dispatch console</h1>
        </div>
        <p>
          This route is admin-only. The first admin surface exists to keep
          fulfillment real before we automate matching.
        </p>
      </header>

      <section className="admin-grid">
        <div className="list-card">
          <div className="list-card-header">
            <h2>Booking queue</h2>
            <span>{bookings.length} total</span>
          </div>
          <div className="job-list">
            {bookings.length === 0 ? (
              <article className="empty-card">
                <strong>No live bookings yet</strong>
                <p>
                  New submissions from the customer flow will land here for manual
                  dispatch.
                </p>
              </article>
            ) : (
              bookings.map((booking) => (
                <article className="job-card" key={booking.id}>
                  <div>
                    <span>{booking.id}</span>
                    <strong>
                      {booking.pickupAddress} to {booking.dropoffAddress}
                    </strong>
                    <p>
                      {booking.loadingHelp ? "Loading help needed" : "No loading help"}
                    </p>
                  </div>
                  <div>
                    <span>{formatCents(booking.estimatedPriceCents)}</span>
                    <strong>{booking.status}</strong>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>

        <div className="list-card">
          <div className="list-card-header">
            <h2>Driver roster</h2>
            <span>Availability</span>
          </div>
          <div className="job-list">
            {drivers.map((driver) => (
              <article className="job-card" key={driver.name}>
                <div>
                  <span>{driver.vehicle}</span>
                  <strong>{driver.name}</strong>
                </div>
                <div>
                  <span>Status</span>
                  <strong>{driver.status}</strong>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
