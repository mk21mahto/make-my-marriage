import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getCurrentWedding } from "@/modules/wedding/services/wedding-service";
import { WeddingSettingsForm } from "@/components/wedding/wedding-settings-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const wedding = await getCurrentWedding(user.id);
  if (!wedding) redirect("/onboarding");

  return (
    <main className="min-h-screen bg-[#fcf9f6] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#a1847f]">Workspace settings</p>
        <h1 className="mt-3 font-serif text-4xl text-[#54192d]">Edit wedding details</h1>
        <p className="mt-3 text-sm leading-6 text-[#716560]">Keep the shared wedding workspace details current for everyone on your team.</p>
        <section className="mt-8 rounded-3xl border border-[#e7ded9] bg-white p-6 shadow-[0_8px_24px_rgba(41,39,37,0.04)] sm:p-8">
          <WeddingSettingsForm wedding={wedding} />
        </section>
        <a className="mt-6 inline-flex text-sm font-semibold text-[#702f43] hover:underline" href="/settings/members">Invite workspace members →</a>
        <br />
        <a className="mt-6 inline-flex text-sm font-semibold text-[#702f43] hover:underline" href="/dashboard">← Back to overview</a>
      </div>
    </main>
  );
}
