import { DriverWorkspace } from "@/components/driver-workspace";
import { requireUser } from "@/lib/auth";
import { listBookings } from "@/lib/bookings-store";

export default async function DriverPage() {
  const user = await requireUser(["driver"]);
  const bookings = await listBookings();

  return (
    <main className="workspace-shell">
      <header className="workspace-header">
        <div>
          <span className="eyebrow">Driver flow</span>
          <h1>{user.name}&apos;s driver dashboard</h1>
        </div>
        <p>
          This route is driver-only and is focused on availability, payout clarity,
          and fast job acceptance on mobile.
        </p>
      </header>

      <DriverWorkspace driver={user} bookings={bookings} />
    </main>
  );
}
