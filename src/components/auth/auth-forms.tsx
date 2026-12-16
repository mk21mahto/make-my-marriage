"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

type AuthMode = "login" | "register";

export function AuthForm({ mode, redirectTo, inviteToken }: { mode: AuthMode; redirectTo?: string; inviteToken?: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const response = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mode === "register" ? { name, email, password } : { email, password }),
    });
    const result = (await response.json()) as { success: boolean; error?: { message: string } };

    setIsSubmitting(false);
    if (!response.ok || !result.success) {
      setError(result.error?.message ?? "Something went wrong. Please try again.");
      return;
    }

    const invitationPath = inviteToken ? `/join/${encodeURIComponent(inviteToken)}` : undefined;
    if (mode === "register") {
      window.location.href = invitationPath ?? "/onboarding";
    } else {
      if (invitationPath) {
        window.location.href = invitationPath;
        return;
      }
      const weddingResponse = await fetch("/api/weddings/current", { credentials: "include" });
      window.location.href = weddingResponse.ok ? redirectTo ?? "/dashboard" : "/onboarding";
    }
    router.refresh();
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      {mode === "register" && (
        <label className="block text-sm font-semibold text-[#514641]">
          Name
          <input className="mt-2 w-full rounded-xl border border-[#d9c7c1] bg-white px-4 py-3 font-normal outline-none ring-[#702f43] focus:ring-2" required value={name} onChange={(event) => setName(event.target.value)} />
        </label>
      )}
      <label className="block text-sm font-semibold text-[#514641]">
        Email
        <input className="mt-2 w-full rounded-xl border border-[#d9c7c1] bg-white px-4 py-3 font-normal outline-none ring-[#702f43] focus:ring-2" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label className="block text-sm font-semibold text-[#514641]">
        Password
        <span className="relative mt-2 block">
          <input className="w-full rounded-xl border border-[#d9c7c1] bg-white px-4 py-3 pr-12 font-normal outline-none ring-[#702f43] focus:ring-2" type={showPassword ? "text" : "password"} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex items-center px-4 text-[#857873] hover:text-[#54192d]"
            onClick={() => setShowPassword((current) => !current)}
            type="button"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </span>
      </label>
      {error && <p className="rounded-xl bg-[#fbe9e7] px-4 py-3 text-sm text-[#9c2f2f]">{error}</p>}
      <button className="w-full rounded-xl bg-[#702f43] px-4 py-3 font-semibold text-white hover:bg-[#54192d] disabled:cursor-not-allowed disabled:opacity-60" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Please wait…" : mode === "register" ? "Create account" : "Log in"}
      </button>
    </form>
  );
}

export function WeddingOnboardingForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", weddingDate: "", location: "", timezone: "Asia/Kolkata" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    const response = await fetch("/api/weddings", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const result = (await response.json()) as { success: boolean; error?: { message: string } };
    setIsSubmitting(false);
    if (!response.ok || !result.success) {
      setError(result.error?.message ?? "Unable to create your wedding workspace.");
      return;
    }

    window.location.href = "/dashboard";
    router.refresh();
  }

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <form className="grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit}>
      {(["name", "location"] as const).map((field) => (
        <label className="block text-sm font-semibold text-[#514641]" key={field}>
          {field === "name" ? "Wedding name" : "Location"}
          <input className="mt-2 w-full rounded-xl border border-[#d9c7c1] bg-white px-4 py-3 font-normal outline-none ring-[#702f43] focus:ring-2" required value={form[field]} onChange={(event) => updateField(field, event.target.value)} />
        </label>
      ))}
      <label className="block text-sm font-semibold text-[#514641]">
        Wedding date
        <input className="mt-2 w-full rounded-xl border border-[#d9c7c1] bg-white px-4 py-3 font-normal outline-none ring-[#702f43] focus:ring-2" type="date" required value={form.weddingDate} onChange={(event) => updateField("weddingDate", event.target.value)} />
      </label>
      <label className="block text-sm font-semibold text-[#514641]">
        Timezone
        <input className="mt-2 w-full rounded-xl border border-[#d9c7c1] bg-white px-4 py-3 font-normal outline-none ring-[#702f43] focus:ring-2" required value={form.timezone} onChange={(event) => updateField("timezone", event.target.value)} />
      </label>
      {error && <p className="rounded-xl bg-[#fbe9e7] px-4 py-3 text-sm text-[#9c2f2f] sm:col-span-2">{error}</p>}
      <button className="rounded-xl bg-[#702f43] px-4 py-3 font-semibold text-white hover:bg-[#54192d] disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Creating workspace…" : "Create wedding workspace"}
      </button>
    </form>
  );
}

export function LogoutButton({ redirectTo = "/login" }: { redirectTo?: string }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogout() {
    setIsSubmitting(true);
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    window.location.href = redirectTo;
  }

  return (
    <button className="w-full rounded-xl px-4 py-3 text-left text-sm font-semibold text-[#716560] hover:bg-[#f8f3ef]" disabled={isSubmitting} onClick={handleLogout} type="button">
      {isSubmitting ? "Logging out…" : "Log out"}
    </button>
  );
}
