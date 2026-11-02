"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { signOut } from "@/lib/auth/session";
import { isMockMode } from "@/lib/data/env";
import { DemoBadge } from "@/components/ui/DemoBadge";

export function UserFooter() {
  const router = useRouter();

  return (
    <div className="border-t border-line px-5 py-4">
      {isMockMode() ? (
        <div className="mb-3">
          <DemoBadge />
        </div>
      ) : null}
      <Button
        variant="secondary"
        className="py-2 text-xs"
        onClick={() => {
          void signOut().then(() => {
            router.push("/login");
            router.refresh();
          });
        }}
      >
        Log out
      </Button>
    </div>
  );
}
