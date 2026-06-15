import Link from "next/link";
import {
  User,
  Package,
  Heart,
  MapPin,
  Palette,
  Bell,
  Settings,
} from "lucide-react";

const NAV = [
  { label: "Profile", href: "/dashboard", icon: User },
  { label: "Orders", href: "/dashboard/orders", icon: Package },
  { label: "Wishlist", href: "/dashboard/wishlist", icon: Heart },
  { label: "Addresses", href: "/dashboard/addresses", icon: MapPin },
  { label: "Saved Designs", href: "/dashboard/designs", icon: Palette },
  { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="container-px mx-auto max-w-[1440px] pb-24 pt-28 md:pt-36">
      <h1 className="display-heading mb-10 text-4xl md:text-5xl">My Account</h1>
      <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
        <nav className="h-fit space-y-1">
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
        <div>{children}</div>
      </div>
    </div>
  );
}
