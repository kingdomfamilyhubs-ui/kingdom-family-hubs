
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MessageSquare, Shield, GraduationCap, User, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { label: "HOME", href: "/dashboard", icon: Home },
  { label: "CONNECT", href: "/dashboard/hubs", icon: MessageSquare },
  { label: "WAR ROOM", href: "/dashboard/prayer-wall", icon: Shield },
  { label: "MANTLE", href: "/dashboard/mentorship", icon: Sparkles },
  { label: "PROFILE", href: "/dashboard/profile", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-xl bg-white border-t border-primary/10 h-20 flex items-center justify-around px-2 z-50 shadow-[0_-4px_10px_-1px_rgba(0,0,0,0.05)]">
      {tabs.map((tab) => {
        const isActive = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className="flex flex-col items-center gap-1 group relative py-2 w-full"
          >
            <div className="relative flex flex-col items-center">
              {isActive && (
                <div className="absolute -top-1 w-12 h-10 bg-primary/10 rounded-2xl -z-10 transition-all duration-300" />
              )}
              <tab.icon
                className={cn(
                  "h-6 w-6 transition-colors duration-200",
                  isActive ? "text-primary" : "text-muted-foreground/60"
                )}
              />
            </div>
            <span
              className={cn(
                "text-[9px] font-black tracking-widest transition-colors duration-200 mt-1 uppercase",
                isActive ? "text-primary" : "text-muted-foreground/60"
              )}
            >
              {tab.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
