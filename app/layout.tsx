import type { Metadata } from "next";

import Link from "next/link";

import { LogoutButton } from "@/components/logout-button";
import { getCurrentSessionUser, getRoleHome } from "@/lib/auth";

import "./globals.css";

export const metadata: Metadata = {
  title: "GreenHaul",
  description: "Truck-first local delivery and move marketplace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const sessionPromise = getCurrentSessionUser();

  return (
    <html lang="en">
      <body>
        {/* Top-level shell keeps auth state visible across routes. */}
        <Header sessionPromise={sessionPromise} />
        {children}
      </body>
    </html>
  );
}

async function Header({
  sessionPromise,
}: {
  sessionPromise: ReturnType<typeof getCurrentSessionUser>;
}) {
  const user = await sessionPromise;

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand-mark" href="/">
          <span className="brand-badge" />
          <strong>GreenHaul</strong>
        </Link>

        <nav className="site-nav">
          <Link href="/">Home</Link>
          <Link href="/book">Book</Link>
          <Link href="/driver">Driver</Link>
          <Link href="/admin">Admin</Link>
        </nav>

        <div className="session-strip">
          {user ? (
            <>
              <div className="session-chip">
                <span>{user.role}</span>
                <strong>{user.name}</strong>
              </div>
              <Link className="button button-secondary button-compact" href={getRoleHome(user.role)}>
                My view
              </Link>
              <LogoutButton />
            </>
          ) : (
            <Link className="button button-primary button-compact" href="/login">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
