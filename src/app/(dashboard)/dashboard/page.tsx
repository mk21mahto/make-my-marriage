import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  Images,
  LayoutDashboard,
  ListChecks,
  MapPin,
  Menu,
  Settings,
  Store,
  Users,
  WalletCards,
} from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getCurrentWedding } from "@/modules/wedding/services/wedding-service";
import { LogoutButton } from "@/components/auth/auth-forms";

type UserRole = "admin" | "manager";

const events = [
  {
    name: "Mehendi",
    date: "18 Feb 2027",
    time: "11:00 AM",
    venue: "Jagmandir Island Courtyard",
  },
  {
    name: "Sangeet",
    date: "19 Feb 2027",
    time: "7:30 PM",
    venue: "Zenana Mahal, City Palace",
  },
  {
    name: "Wedding Ceremony",
    date: "20 Feb 2027",
    time: "4:30 PM",
    venue: "Taj Lake Palace Lawns",
  },
];

const pendingTasks = [
  { title: "Finalize Sangeet playlist & DJ cue", assignee: "Priya", status: "In progress" },
  { title: "Confirm airport transfers for Delhi guests", assignee: "Rohan", status: "To do" },
  { title: "Approve Mehendi floral & seating layout", assignee: "Meera's Mom", status: "To do" },
];

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Events", href: "/dashboard/events", icon: CalendarDays },
  { label: "Tasks", href: "/dashboard/tasks", icon: ListChecks },
  { label: "Guests", href: "/dashboard/guests", icon: Users },
  { label: "Expenses", href: "/dashboard/expenses", icon: WalletCards },
  { label: "Vendors", href: "/dashboard/vendors", icon: Store },
  { label: "Photo Gallery", href: "/dashboard/gallery", icon: Images },
  { label: "Wedding Website", href: "/website", icon: ArrowRight },
];

function StatusPill({ status }: { status: string }) {
  const isInProgress = status === "In progress";

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        isInProgress ? "bg-[#f7dce4] text-[#702f43]" : "bg-[#f2efec] text-[#665a55]"
      }`}
    >
      {status}
    </span>
  );
}

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const wedding = await getCurrentWedding(user.id);
  if (!wedding) {
    redirect("/onboarding" as never);
  }

  const currentUserRole: UserRole = wedding.role;

  return (
    <div className="min-h-screen bg-[#fcf9f6] text-[#261d1a]">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-72 shrink-0 flex-col border-r border-[#e7ded9] bg-[#fffefd] px-6 py-7 lg:flex">
          <div className="flex items-center gap-3 border-b border-[#eee7e2] pb-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#702f43] font-serif text-lg text-white">
              M
            </div>
            <div>
              <p className="font-serif text-lg text-[#54192d]">Make My Marriage</p>
              <p className="text-xs text-[#857873]">Aarav &amp; Meera&apos;s wedding</p>
            </div>
          </div>

          <nav className="mt-8 flex flex-1 flex-col gap-1" aria-label="Main navigation">
            {navigation.map(({ label, href, icon: Icon }, index) => (
              <a
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                  index === 0
                    ? "bg-[#f8e9ed] text-[#702f43]"
                    : "text-[#716560] hover:bg-[#f8f3ef] hover:text-[#261d1a]"
                }`}
                href={href}
                key={label}
              >
                <Icon size={18} strokeWidth={index === 0 ? 2.4 : 2} />
                {label}
              </a>
            ))}
          </nav>

          <div className="space-y-1">
            <a className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#716560] hover:bg-[#f8f3ef]" href="/settings">
              <Settings size={18} />
              Settings
            </a>
            <LogoutButton />
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b border-[#e7ded9] bg-[#fffefd] px-5 py-5 sm:px-8 lg:px-12">
            <div className="flex items-center gap-3">
              <button className="rounded-lg p-2 text-[#716560] hover:bg-[#f8f3ef] lg:hidden" type="button" aria-label="Open navigation">
                <Menu size={20} />
              </button>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a1847f]">Wedding workspace</p>
                <h1 className="font-serif text-xl text-[#54192d] sm:text-2xl">Aarav &amp; Meera&apos;s Wedding</h1>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden rounded-full bg-[#f8e9ed] px-4 py-2 text-sm font-semibold text-[#702f43] sm:inline-flex">
                {currentUserRole === "admin" ? "Admin" : "Manager"}
              </span>
              <button className="flex items-center gap-2 rounded-full border border-[#e7ded9] bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-[#514641]" type="button">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#d8b4bd] font-serif text-[#54192d]">AM</span>
                <ChevronDown size={15} />
              </button>
            </div>
          </header>

          <div className="mx-auto max-w-[1280px] space-y-8 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
            <section className="flex flex-col justify-between gap-6 border-b border-[#e7ded9] pb-8 md:flex-row md:items-end">
              <div>
                <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[#a1847f]">Your wedding at a glance</p>
                <h2 className="max-w-2xl font-serif text-4xl leading-tight text-[#261d1a] sm:text-5xl">
                  Everything in one shared workspace.
                </h2>
                <p className="mt-4 flex items-center gap-2 text-sm text-[#716560]">
                  <MapPin size={16} /> Udaipur, Rajasthan <span className="text-[#c7b7b0]">•</span> 18–21 February 2027
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a className="rounded-xl border border-[#d9c7c1] px-4 py-3 text-sm font-semibold text-[#702f43] hover:bg-[#fffefd]" href="/settings">
                  Edit wedding
                </a>
                <a className="rounded-xl border border-[#d9c7c1] px-4 py-3 text-sm font-semibold text-[#702f43] hover:bg-[#fffefd]" href="/dashboard/events">
                  View events
                </a>
                <a className="rounded-xl bg-[#702f43] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#54192d]" href="/dashboard/tasks">
                  View tasks
                </a>
              </div>
            </section>

            <section className="grid gap-5 lg:grid-cols-[1fr_1.65fr]">
              <article className="rounded-2xl bg-[#702f43] p-7 text-white shadow-[0_14px_35px_rgba(84,25,45,0.15)] sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#f2c7d1]">Wedding countdown</p>
                    <p className="mt-10 font-serif text-7xl leading-none sm:text-8xl">45</p>
                    <p className="mt-3 text-lg text-[#f8e9ed]">days until the wedding</p>
                  </div>
                  <Clock3 className="text-[#f2c7d1]" size={26} />
                </div>
                <div className="mt-12 border-t border-white/20 pt-4 text-sm text-[#f2c7d1]">Primary wedding date · 20 February 2027</div>
              </article>

              <article className="rounded-2xl border border-[#e7ded9] bg-white p-7 shadow-[0_8px_24px_rgba(41,39,37,0.04)] sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#a1847f]">Planning snapshot</p>
                    <h3 className="mt-2 font-serif text-2xl text-[#261d1a]">Upcoming events</h3>
                  </div>
                  <a className="flex items-center gap-1 text-sm font-semibold text-[#702f43]" href="/dashboard/events">
                    View all <ArrowRight size={16} />
                  </a>
                </div>
                <div className="mt-6 grid gap-3 md:grid-cols-3">
                  {events.map((event) => (
                    <div className="rounded-xl bg-[#fcf9f6] p-4" key={event.name}>
                      <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#a1847f]">{event.date}</p>
                      <h4 className="mt-3 font-serif text-xl text-[#54192d]">{event.name}</h4>
                      <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#716560]"><Clock3 size={14} /> {event.time}</p>
                      <p className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-[#857873]"><MapPin className="mt-0.5 shrink-0" size={14} /> {event.venue}</p>
                    </div>
                  ))}
                </div>
              </article>
            </section>

            <section className="grid gap-5 lg:grid-cols-[1.4fr_0.9fr]">
              <article className="rounded-2xl border border-[#e7ded9] bg-white p-7 shadow-[0_8px_24px_rgba(41,39,37,0.04)] sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#a1847f]">Shared checklist</p>
                    <h3 className="mt-2 font-serif text-2xl text-[#261d1a]">Pending tasks</h3>
                  </div>
                  <a className="flex items-center gap-1 text-sm font-semibold text-[#702f43]" href="/dashboard/tasks">
                    View all <ArrowRight size={16} />
                  </a>
                </div>
                <div className="mt-6 divide-y divide-[#eee7e2]">
                  {pendingTasks.map((task) => (
                    <div className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0" key={task.title}>
                      <div className="flex min-w-0 items-start gap-3">
                        <CheckCircle2 className="mt-0.5 shrink-0 text-[#b99ca3]" size={19} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#352925]">{task.title}</p>
                          <p className="mt-1 text-xs text-[#857873]">Assigned to {task.assignee}</p>
                        </div>
                      </div>
                      <StatusPill status={task.status} />
                    </div>
                  ))}
                </div>
              </article>

              {currentUserRole === "admin" ? (
                <article className="rounded-2xl border border-[#e7ded9] bg-[#fffefd] p-7 shadow-[0_8px_24px_rgba(41,39,37,0.04)] sm:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#a1847f]">Admin summary</p>
                      <h3 className="mt-2 font-serif text-2xl text-[#261d1a]">Total expenses</h3>
                    </div>
                    <CircleDollarSign className="text-[#702f43]" size={24} />
                  </div>
                  <p className="mt-12 font-serif text-5xl text-[#54192d]">₹14,80,000</p>
                  <p className="mt-3 text-sm text-[#716560]">Total recorded expenses</p>
                  <a className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#702f43]" href="/dashboard/expenses">
                    Open expenses <ArrowRight size={16} />
                  </a>
                </article>
              ) : (
                <article className="rounded-2xl border border-[#e7ded9] bg-[#fffefd] p-7 sm:p-8">
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#a1847f]">Shared workspace</p>
                  <h3 className="mt-2 font-serif text-2xl text-[#261d1a]">Keep planning together</h3>
                  <p className="mt-4 text-sm leading-6 text-[#716560]">View and manage individual expense records from the Expenses section.</p>
                  <a className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#702f43]" href="/dashboard/expenses">
                    Open expenses <ArrowRight size={16} />
                  </a>
                </article>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
