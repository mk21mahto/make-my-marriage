import { WeddingOnboardingForm } from "@/components/auth/auth-forms";
import { getCurrentUser } from "@/lib/auth/session";
import { getCurrentWedding } from "@/modules/wedding/services/wedding-service";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function WeddingOnboardingPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const wedding = await getCurrentWedding(user.id);
  if (wedding) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-[#fcf9f6] px-5 py-12 sm:px-8">
      <section className="mx-auto max-w-3xl rounded-3xl border border-[#e7ded9] bg-white p-8 shadow-[0_14px_40px_rgba(84,25,45,0.08)] sm:p-12">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#a1847f]">Your wedding workspace</p>
        <h1 className="mt-4 font-serif text-4xl text-[#54192d]">Let&apos;s set up the essentials.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#716560]">You&apos;ll become the first Admin of this workspace. You can add other wedding members once the workspace is ready.</p>
        <div className="mt-9"><WeddingOnboardingForm /></div>
      </section>
    </main>
  );
}
