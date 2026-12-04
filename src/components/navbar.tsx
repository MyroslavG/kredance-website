"use client";

import { useState, useEffect, useId, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, ChevronDown } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const services = [
  { name: "Facebook Lead Generation", href: "/services/facebook-lead-generation" },
  { name: "Google Ads", href: "/services/google-ads" },
  { name: "Website SEO", href: "/services/website-seo" },
  { name: "Ecommerce", href: "/services/ecommerce" },
  { name: "Automation", href: "/ai-automation" },
];

const navLinks = [
  { name: "Websites", href: "/services/website-development" },
  { name: "Advertising", href: "/services/advertisement-creation" },
  { name: "Portfolio", href: "/portfolio" },
  { name: "Guides", href: "/guides" },
];

const moreLinks = [
  { name: "All Services", href: "/services" },
  { name: "Testimonials", href: "/testimonials" },
];

export function Navbar() {
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const desktopMenuRef = useRef<HTMLDivElement>(null);
  const desktopTriggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const pathname = usePathname();
  const activeLink = (href: string) => pathname === href ||
    ((href === "/guides" || href === "/portfolio") && pathname.startsWith(`${href}/`));
  const closeMobile = () => {
    setMobileOpen(false);
    setMobileServicesOpen(false);
  };

  useEffect(() => {
    if (!servicesOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (!desktopMenuRef.current?.contains(event.target as Node)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [servicesOpen]);

  return (
    <nav
      aria-label="Main navigation"
      className="site-header fixed inset-x-0 top-0 z-[45] border-b border-black/10 bg-[#f8f7f5]/95 backdrop-blur-md"
    >
      <div className="studio-container">
        <div className="flex h-[calc(var(--site-header-height)-1px)] items-center justify-between gap-2.5">
          {/* Logo */}
          <Link id="site-home-link" href="/" aria-label="Kredance home" className="flex shrink-0 items-center gap-1.5 text-base font-bold tracking-[-.045em] sm:gap-2 sm:text-lg" onClick={() => setServicesOpen(false)}>
            <Image
              src="/black_no_bg.png"
              alt=""
              width={33}
              height={33}
            />
            Kredance
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                active={activeLink(link.href)}
                onClick={() => setServicesOpen(false)}
              >
                {link.name}
              </NavLink>
            ))}
            <div
              ref={desktopMenuRef}
              className="relative"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setServicesOpen(false);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape" && servicesOpen) {
                  event.preventDefault();
                  setServicesOpen(false);
                  desktopTriggerRef.current?.focus();
                }
              }}
            >
              <button
                ref={desktopTriggerRef}
                type="button"
                aria-expanded={servicesOpen}
                aria-controls={`${menuId}-desktop`}
                onClick={() => setServicesOpen((open) => !open)}
                className="flex cursor-pointer items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-nebulosity/80 transition-colors hover:bg-nebulosity/5 hover:text-nebulosity"
              >
                More
                <ChevronDown
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    servicesOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
                <div
                  id={`${menuId}-desktop`}
                  hidden={!servicesOpen}
                  className="absolute top-full right-0 pt-2"
                >
                  <div className="w-64 max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-lg bg-white shadow-xl shadow-black/10 border border-black/10 p-2">
                    <div className="flex flex-col gap-0.5">
                      {[...moreLinks, ...services].map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          aria-current={pathname === link.href ? "page" : undefined}
                          onClick={() => setServicesOpen(false)}
                          className="px-3 py-2 text-sm text-nebulosity/70 hover:text-nebulosity hover:bg-neon-navy/5 rounded-lg transition-colors"
                        >
                          {link.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <Link href="/contact" aria-current={pathname === "/contact" ? "page" : undefined} data-placement="nav" className="studio-button whitespace-nowrap !px-2.5 sm:!px-4">
              Start a project
            </Link>
            <div className="lg:hidden">
            <Sheet
              open={mobileOpen}
              onOpenChange={(open) => {
                setMobileOpen(open);
                if (!open) setMobileServicesOpen(false);
              }}
            >
              <SheetTrigger
                render={<button type="button" aria-label="Open menu" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-nebulosity/5 transition-colors" />}
              >
                <Menu aria-hidden="true" className="h-5 w-5 text-nebulosity" />
              </SheetTrigger>
              <SheetContent side="right" className="w-80 max-w-full bg-white border-l border-black/5 p-0">
                <div className="flex flex-col h-full min-h-0">
                  <div className="p-6 border-b border-black/5">
                    <SheetTitle className="sr-only">Navigation</SheetTitle>
                    <Image
                      src="/black_no_bg.png"
                      alt="Kredance"
                      width={44}
                      height={44}
                    />
                  </div>
                  <div className="flex-1 overflow-y-auto p-4">
                    <div className="flex flex-col gap-1">
                      {navLinks.map((link) => (
                        <MobileNavLink
                          key={link.href}
                          href={link.href}
                          active={activeLink(link.href)}
                          onClick={closeMobile}
                        >
                          {link.name}
                        </MobileNavLink>
                      ))}

                      <div>
                        <button
                          type="button"
                          aria-expanded={mobileServicesOpen}
                          aria-controls={`${menuId}-mobile`}
                          onClick={() => setMobileServicesOpen((open) => !open)}
                          className="flex items-center justify-between w-full px-4 py-3 text-sm font-medium rounded-xl text-nebulosity/70 hover:text-nebulosity hover:bg-nebulosity/5 transition-colors"
                        >
                          More
                          <ChevronDown
                            aria-hidden="true"
                            className={`h-4 w-4 transition-transform duration-200 ${
                              mobileServicesOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                          <div
                            id={`${menuId}-mobile`}
                            hidden={!mobileServicesOpen}
                          >
                            <div className="pl-4 flex flex-col gap-0.5">
                              {[...moreLinks, ...services].map((link) => (
                                <MobileNavLink
                                  key={link.href}
                                  href={link.href}
                                  active={pathname === link.href}
                                  onClick={closeMobile}
                                >
                                  {link.name}
                                </MobileNavLink>
                              ))}
                            </div>
                          </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 border-t border-black/5">
                    <Link
                      href="/contact"
                      onClick={closeMobile}
                      className="studio-button w-full"
                    >
                      Get in Touch
                    </Link>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({
  href,
  children,
  active,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`whitespace-nowrap px-3 py-2 text-sm font-medium transition-colors rounded-md ${
        active
          ? "bg-[#f6dfec] text-[#821b50]"
          : "text-nebulosity/80 hover:text-nebulosity hover:bg-nebulosity/5"
      }`}
    >
      {children}
    </Link>
  );
}

function MobileNavLink({
  href,
  children,
  active,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
        active
          ? "text-nebulosity bg-nebulosity/5"
          : "text-nebulosity/70 hover:text-nebulosity hover:bg-nebulosity/5"
      }`}
    >
      {children}
    </Link>
  );
}
