import Link from "next/link";

import { getCurrentSessionUser, getRoleHome, listAvailableUsers } from "@/lib/auth";

type LoginPageProps = {
  searchParams?: Promise<{
    next?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = (await searchParams) ?? {};
  const nextPath = typeof params.next === "string" && params.next.startsWith("/")
    ? params.next
    : undefined;
  const currentUser = await getCurrentSessionUser();

  if (currentUser) {
    const destination = nextPath ?? getRoleHome(currentUser.role);
    return (
      <main className="auth-shell">
        <section className="auth-card">
          <span className="eyebrow">Already signed in</span>
          <h1>{currentUser.name}</h1>
          <p>
            You&apos;re signed in as {currentUser.role}. Continue to your role home or
            return to the homepage.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href={destination}>
              Continue
            </Link>
            <Link className="button button-secondary" href="/">
              Home
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const users = await listAvailableUsers();

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <span className="eyebrow">Access the POC</span>
        <h1>Choose a role</h1>
        <p>
          This auth layer uses local demo sessions by default and can read role
          profiles from Supabase when configured.
        </p>

        <div className="login-grid">
          {users.map((user) => (
            <form action="/api/session" className="login-option" key={user.email} method="post">
              <input name="email" type="hidden" value={user.email} />
              <input name="next" type="hidden" value={nextPath ?? ""} />
              <span>{user.role}</span>
              <strong>{user.name}</strong>
              <p>{user.email}</p>
              <button className="button button-primary" type="submit">
                Continue as {user.role}
              </button>
            </form>
          ))}
        </div>
      </section>
    </main>
  );
}
