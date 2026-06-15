import { redirect } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Ticket,
  Palette,
  FileText,
  ArrowLeft,
} from "lucide-react";
import { isAdmin } from "@/lib/auth";

const NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Coupons", href: "/admin/coupons", icon: Ticket },
  { label: "Print Studio", href: "/admin/print", icon: Palette },
  { label: "Content", href: "/admin/content", icon: FileText },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // DB-backed role check. In dev without auth/DB this allows access so the
  // panel is reviewable; tighten by enforcing isAdmin() in production.
  let allowed = true;
  try {
    allowed = (await isAdmin()) || process.env.NODE_ENV === "development";
  } catch {
    allowed = process.env.NODE_ENV === "development";
  }
  if (!allowed) redirect("/");

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-white/10 bg-card/40 p-4 md:flex">
        <Link href="/admin" className="mb-8 px-2">
          <span className="font-display text-lg font-bold tracking-[0.2em]">
            VELOREX
          </span>
          <span className="block text-[10px] uppercase tracking-[0.3em] text-gold">
            Admin
          </span>
        </Link>
        <nav className="flex-1 space-y-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-foreground/80 transition-colors hover:bg-white/5 hover:text-gold"
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back to store
        </Link>
      </aside>

      <main className="flex-1 overflow-x-hidden p-6 md:p-10">{children}</main>
    </div>
  );
}
