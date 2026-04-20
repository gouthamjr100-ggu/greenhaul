"use client";

import { useTransition } from "react";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      className="button button-secondary button-compact"
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          await fetch("/api/session/logout", {
            method: "POST",
          });
          router.push("/login");
          router.refresh();
        });
      }}
      type="button"
    >
      {isPending ? "Signing out..." : "Sign out"}
    </button>
  );
}
