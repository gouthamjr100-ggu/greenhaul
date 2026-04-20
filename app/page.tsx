import Link from "next/link";

import { getCurrentSessionUser, getRoleHome } from "@/lib/auth";

const launchStats = [
  { label: "Launch market", value: "Tempe first" },
  { label: "Dispatch model", value: "Manual fallback" },
  { label: "Booking promise", value: "Upfront pricing" },
];

const whyNow = [
  "Book a truck-based move or delivery in minutes.",
  "Match local demand with verified truck owners and small fleets.",
  "Focus on real paid trips before adding automation or AI.",
];

const routes = [
  {
    href: "/book",
    title: "Customer booking",
    body: "POC booking flow with a tight, conversion-focused intake form.",
  },
  {
    href: "/driver",
    title: "Driver dashboard",
    body: "Availability, assigned jobs, and payout-focused trip workflow.",
  },
  {
    href: "/admin",
    title: "Admin dispatch",
    body: "Live queue for approvals, manual assignment, and trip oversight.",
  },
];

export default async function HomePage() {
  const user = await getCurrentSessionUser();
  const primaryHref = user ? getRoleHome(user.role) : "/login";
  const primaryLabel = user ? `Open ${user.role} workspace` : "Choose a role";

  return (
    <main className="page-shell">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">POC-first rebuild</div>
          <h1>Truck-based moves and deliveries, without the truck rental detour.</h1>
          <p className="hero-text">
            GreenHaul is a local marketplace for short-haul moves and urgent
            deliveries. We are starting with a single-city, truck-first product
            designed to prove real demand before we add anything extra.
          </p>
          {user ? (
            <div className="role-banner">
              Signed in as <strong>{user.name}</strong> on the <strong>{user.role}</strong> track.
            </div>
          ) : null}
          <div className="hero-actions">
            <Link className="button button-primary" href={primaryHref}>
              {primaryLabel}
            </Link>
            <Link className="button button-secondary" href="/admin">
              View dispatch flow
            </Link>
          </div>
        </div>

        <aside className="hero-panel">
          <div className="panel-kicker">Launch snapshot</div>
          <div className="stat-grid">
            {launchStats.map((item) => (
              <div className="stat-card" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
          <div className="callout">
            The first version is deliberately operational: customer books, admin
            assigns, driver completes, payment captures.
          </div>
        </aside>
      </section>

      <section className="section-grid">
        <div className="section-heading">
          <span className="eyebrow">What this build is</span>
          <h2>A narrow marketplace product with strong UX and honest scope.</h2>
        </div>
        <div className="feature-list">
          {whyNow.map((item) => (
            <article className="feature-card" key={item}>
              <div className="feature-badge" />
              <p>{item}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-grid">
        <div className="section-heading">
          <span className="eyebrow">App slices</span>
          <h2>We can already start wiring the real surfaces we’ll need.</h2>
        </div>
        <div className="route-grid">
          {routes.map((route) => (
            <Link className="route-card" href={route.href} key={route.href}>
              <span className="route-label">{route.href}</span>
              <h3>{route.title}</h3>
              <p>{route.body}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
