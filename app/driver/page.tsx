import { requireUser } from "@/lib/auth";

const jobs = [
  {
    id: "GH-1041",
    route: "Tempe -> Chandler",
    payout: "$64",
    status: "Assigned now",
  },
  {
    id: "GH-1038",
    route: "Scottsdale -> Tempe",
    payout: "$48",
    status: "Scheduled later",
  },
];

export default async function DriverPage() {
  const user = await requireUser(["driver"]);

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

      <section className="workspace-grid">
        <div className="panel-stack">
          <article className="dashboard-card accent-green">
            <span>Availability</span>
            <strong>Online until 2:00 PM</strong>
            <p>Weekend side-hustle style scheduling is core to the supply thesis.</p>
          </article>

          <article className="dashboard-card">
            <span>Today&apos;s earnings</span>
            <strong>$112</strong>
            <p>Simple, payout-forward framing beats a cluttered metrics view right now.</p>
          </article>
        </div>

        <div className="list-card">
          <div className="list-card-header">
            <h2>Open and upcoming jobs</h2>
            <span>2 jobs</span>
          </div>
          <div className="job-list">
            {jobs.map((job) => (
              <article className="job-card" key={job.id}>
                <div>
                  <span>{job.id}</span>
                  <strong>{job.route}</strong>
                </div>
                <div>
                  <span>{job.status}</span>
                  <strong>{job.payout}</strong>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
