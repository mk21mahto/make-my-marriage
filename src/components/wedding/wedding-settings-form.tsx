"use client";

import { useState } from "react";

type Wedding = { name: string; weddingDate?: string; timezone: string; location: string | null };

export function WeddingSettingsForm({ wedding }: { wedding: Wedding }) {
  const [form, setForm] = useState({ name: wedding.name, weddingDate: wedding.weddingDate ?? "", timezone: wedding.timezone, location: wedding.location ?? "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");
    setError("");
    const response = await fetch("/api/weddings/current", { method: "PATCH", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const result = (await response.json()) as { success: boolean; error?: { message: string } };
    setIsSaving(false);
    if (!response.ok || !result.success) {
      setError(result.error?.message ?? "Unable to save wedding details.");
      return;
    }
    setMessage("Wedding details saved.");
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <label className="block text-sm font-semibold text-[#514641]">Wedding name<input className="mt-2 w-full rounded-xl border border-[#d9c7c1] bg-white px-4 py-3 font-normal outline-none ring-[#702f43] focus:ring-2" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-[#514641]">Wedding date<input className="mt-2 w-full rounded-xl border border-[#d9c7c1] bg-white px-4 py-3 font-normal outline-none ring-[#702f43] focus:ring-2" type="date" required value={form.weddingDate} onChange={(event) => setForm({ ...form, weddingDate: event.target.value })} /></label>
        <label className="block text-sm font-semibold text-[#514641]">Timezone<input className="mt-2 w-full rounded-xl border border-[#d9c7c1] bg-white px-4 py-3 font-normal outline-none ring-[#702f43] focus:ring-2" required value={form.timezone} onChange={(event) => setForm({ ...form, timezone: event.target.value })} /></label>
      </div>
      <label className="block text-sm font-semibold text-[#514641]">Location<input className="mt-2 w-full rounded-xl border border-[#d9c7c1] bg-white px-4 py-3 font-normal outline-none ring-[#702f43] focus:ring-2" required value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} /></label>
      {message && <p className="rounded-xl bg-[#e8f4eb] px-4 py-3 text-sm text-[#28613a]">{message}</p>}
      {error && <p className="rounded-xl bg-[#fbe9e7] px-4 py-3 text-sm text-[#9c2f2f]">{error}</p>}
      <button className="rounded-xl bg-[#702f43] px-5 py-3 text-sm font-semibold text-white hover:bg-[#54192d] disabled:opacity-60" disabled={isSaving} type="submit">{isSaving ? "Saving…" : "Save changes"}</button>
    </form>
  );
}
