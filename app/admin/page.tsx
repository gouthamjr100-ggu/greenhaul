import { AdminDispatchBoard } from "@/components/admin-dispatch-board";
import { listAvailableUsers, requireUser } from "@/lib/auth";
import { listBookings } from "@/lib/bookings-store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await requireUser(["admin"]);
  const bookings = await listBookings();
  const drivers = (await listAvailableUsers()).filter((candidate) => candidate.role === "driver");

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

      <AdminDispatchBoard bookings={bookings} drivers={drivers} />
    </main>
  );
}
