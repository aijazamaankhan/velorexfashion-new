import Link from "next/link";
import { Instagram, Twitter, Youtube } from "lucide-react";
import { ECOSYSTEM } from "@/lib/constants";
import { NewsletterForm } from "@/components/marketing/newsletter-form";

const SHOP_LINKS = [
  { label: "All Products", href: "/shop" },
  { label: "Oversized Tees", href: "/shop?category=oversized-tshirts" },
  { label: "Hoodies", href: "/shop?category=hoodies" },
  { label: "Limited Drops", href: "/collections/limited-drops" },
  { label: "Customize", href: "/studio" },
];

const SUPPORT_LINKS = [
  { label: "Shipping & Returns", href: "/shipping" },
  { label: "Size Guide", href: "/size-guide" },
  { label: "Track Order", href: "/dashboard/orders" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-secondary/30">
      <div className="container-px mx-auto max-w-[1440px] py-16">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:grid-cols-5">
          <div className="col-span-2 lg:col-span-2">
            <span className="font-display text-2xl font-bold tracking-[0.2em]">
              VELOREX
            </span>
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">
              Premium luxury streetwear from the Velorex creative ecosystem.
              Wear the culture.
            </p>
            <div className="mt-6">
              <p className="mb-3 text-xs uppercase tracking-widest text-gold">
                Join the drop list
              </p>
              <NewsletterForm />
            </div>
            <div className="mt-6 flex gap-4">
              <Link href="#" aria-label="Instagram" className="hover:text-gold">
                <Instagram className="size-5" />
              </Link>
              <Link href="#" aria-label="Twitter" className="hover:text-gold">
                <Twitter className="size-5" />
              </Link>
              <Link href="#" aria-label="YouTube" className="hover:text-gold">
                <Youtube className="size-5" />
              </Link>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-xs uppercase tracking-widest text-muted-foreground">
              Shop
            </h4>
            <ul className="space-y-3 text-sm">
              {SHOP_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-foreground/80 hover:text-gold">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs uppercase tracking-widest text-muted-foreground">
              Support
            </h4>
            <ul className="space-y-3 text-sm">
              {SUPPORT_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-foreground/80 hover:text-gold">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs uppercase tracking-widest text-muted-foreground">
              Ecosystem
            </h4>
            <ul className="space-y-3 text-sm">
              {ECOSYSTEM.map((e) => (
                <li key={e.key}>
                  <Link href={e.href} className="text-foreground/80 hover:text-gold">
                    {e.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-muted-foreground md:flex-row">
          <p>© {new Date().getFullYear()} Velorex Fashion. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-gold">Privacy</Link>
            <Link href="/terms" className="hover:text-gold">Terms</Link>
            <Link href="/refund-policy" className="hover:text-gold">Refunds</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
