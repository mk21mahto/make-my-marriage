"use client";

import { useState } from "react";

export function AcceptInvitationForm({ token }: { token: string }) {
  const [error, setError] = useState("");
  const [isAccepting, setIsAccepting] = useState(false);

  async function acceptInvitation() {
    setIsAccepting(true);
    setError("");
    const response = await fetch(`/api/public/membership-invitations/${encodeURIComponent(token)}/accept`, { method: "POST", credentials: "include" });
    const result = (await response.json()) as { success: boolean; error?: { message: string } };
    if (!response.ok || !result.success) {
      setError(result.error?.message ?? "Unable to accept this invitation.");
      setIsAccepting(false);
      return;
    }
    window.location.href = "/dashboard";
  }

  return (
    <div>
      {error && <p className="mb-4 rounded-xl bg-[#fbe9e7] px-4 py-3 text-sm text-[#9c2f2f]">{error}</p>}
      <button className="rounded-xl bg-[#702f43] px-5 py-3 text-sm font-semibold text-white hover:bg-[#54192d] disabled:opacity-60" disabled={isAccepting} onClick={acceptInvitation} type="button">{isAccepting ? "Joining workspace…" : "Accept invitation"}</button>
    </div>
  );
}
