import { BookingFlow } from "@/components/booking-flow";
import { requireUser } from "@/lib/auth";

export default async function BookingPage() {
  await requireUser(["customer"]);

  return (
    <main className="workspace-shell">
      <header className="workspace-header">
        <div>
          <span className="eyebrow">Customer flow</span>
          <h1>Book a truck-based move or delivery</h1>
        </div>
        <p>
          This route is now customer-gated. It stays focused on clear intake,
          upfront pricing expectations, and fast booking completion.
        </p>
      </header>

      <section className="workspace-grid">
        <BookingFlow />

        <aside className="side-panel">
          <div className="panel-kicker">POC notes</div>
          <ul className="bullet-list">
            <li>Only customer sessions can create bookings.</li>
            <li>Upfront pricing instead of hidden hourly math.</li>
            <li>Structured intake instead of chat-led booking.</li>
            <li>Bookings persist locally or in Supabase depending on config.</li>
          </ul>
        </aside>
      </section>
    </main>
  );
}
