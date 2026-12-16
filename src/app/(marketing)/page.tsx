import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getCurrentWedding } from "@/modules/wedding/services/wedding-service";

export const dynamic = "force-dynamic";

export default async function MarketingHomePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const wedding = await getCurrentWedding(user.id);

  if (!wedding) {
    redirect("/onboarding");
  }

  // Admins and managers currently share the same dashboard surface. The
  // dashboard reads the membership role and applies role-specific UI and
  // permissions there.
  redirect("/dashboard");
}
