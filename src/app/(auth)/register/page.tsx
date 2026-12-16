import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-forms";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ invite?: string }> }) {
  const { invite } = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fcf9f6] px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-[#e7ded9] bg-white p-8 shadow-[0_14px_40px_rgba(84,25,45,0.08)] sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#a1847f]">Make My Marriage</p>
        <h1 className="mt-4 font-serif text-4xl text-[#54192d]">Create your account</h1>
        <p className="mt-3 text-sm leading-6 text-[#716560]">Start a shared workspace for your wedding and invite family members later.</p>
        <div className="mt-8"><AuthForm mode="register" inviteToken={invite} /></div>
        <p className="mt-7 text-center text-sm text-[#716560]">
          Already have an account? <Link className="font-semibold text-[#702f43] hover:underline" href="/login">Log in</Link>
        </p>
      </section>
    </main>
  );
}
