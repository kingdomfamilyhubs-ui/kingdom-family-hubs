
"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Shield,
  BookOpen,
  Globe,
  Radio,
  Sparkles,
  ShieldCheck,
  LogOut,
  Wallet,
  Settings,
  Users
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth, useUser } from "@/firebase";
import { signOut } from "firebase/auth";

const navItems = [
  { icon: LayoutDashboard, label: "Citizen Feed", href: "/dashboard" },
  { icon: Shield, label: "The War Room", href: "/dashboard/prayer-wall" },
  { icon: BookOpen, label: "The Academy", href: "/dashboard/academy" },
  { icon: Globe, label: "Hub Network", href: "/dashboard/hubs" },
  { icon: Radio, label: "Briefing Room", href: "/dashboard/meetings" },
  { icon: Wallet, label: "Stewardship", href: "/dashboard/giving" },
];

const toolItems = [
  { icon: Sparkles, label: "Intelligence AI", href: "/dashboard/ai-assistant" },
];

const adminItems = [
  { icon: ShieldCheck, label: "Citizen Registry", href: "/dashboard/admin/users" },
  { icon: Settings, label: "Module Command", href: "/dashboard/admin/academy" },
];

const ADMIN_EMAIL = "kingdomfamilyhubs@gmail.com";

export function DashboardSidebar() {
  const pathname = usePathname();
  const auth = useAuth();
  const router = useRouter();
  const { user } = useUser();

  const isAdmin = user?.email === ADMIN_EMAIL;

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    router.push("/login");
  };

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarHeader className="h-20 flex items-center px-6 border-b border-white/10 bg-sidebar">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Users className="h-6 w-6" />
          </div>
          <div className="flex flex-col leading-[0.85] group-data-[collapsible=icon]:hidden">
            <span className="font-headline font-black text-lg italic tracking-tighter text-white uppercase">
              FAMILY HUB
            </span>
            <span className="text-[8px] font-black tracking-[0.3em] text-primary uppercase">
              THE MANDATE
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-3 pt-4 bg-sidebar">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-black tracking-[0.2em] text-white/40 uppercase mb-2 px-4">Command Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href} className="mb-1">
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={item.label}
                    className="h-11 rounded-xl px-4 hover:bg-white/5 data-[active=true]:bg-primary data-[active=true]:text-white group transition-all"
                  >
                    <Link href={item.href} className="flex items-center gap-3">
                      <item.icon className="h-5 w-5 opacity-70 group-data-[active=true]:opacity-100" />
                      <span className="font-bold text-sm tracking-tight">{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="bg-white/5 my-4" />

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-black tracking-[0.2em] text-white/40 uppercase mb-2 px-4">Citizen Tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {toolItems.map((item) => (
                <SidebarMenuItem key={item.href} className="mb-1">
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={item.label}
                    className="h-11 rounded-xl px-4 hover:bg-white/5 data-[active=true]:bg-primary data-[active=true]:text-white group transition-all"
                  >
                    <Link href={item.href} className="flex items-center gap-3">
                      <item.icon className="h-5 w-5 opacity-70 group-data-[active=true]:opacity-100" />
                      <span className="font-bold text-sm tracking-tight">{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {isAdmin && (
          <>
            <SidebarSeparator className="bg-white/5 my-4" />
            <SidebarGroup>
              <SidebarGroupLabel className="text-[10px] font-black tracking-[0.2em] text-white/40 uppercase mb-2 px-4">High Command</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {adminItems.map((item) => (
                    <SidebarMenuItem key={item.href} className="mb-1">
                      <SidebarMenuButton
                        asChild
                        isActive={pathname === item.href}
                        tooltip={item.label}
                        className="h-11 rounded-xl px-4 hover:bg-white/5 data-[active=true]:bg-primary data-[active=true]:text-white group transition-all"
                      >
                        <Link href={item.href} className="flex items-center gap-3">
                          <item.icon className="h-5 w-5 opacity-70 group-data-[active=true]:opacity-100" />
                          <span className="font-bold text-sm tracking-tight">{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-white/5 p-6 bg-sidebar">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-4 px-2 group-data-[collapsible=icon]:justify-center">
              <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                <AvatarImage src={user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`} />
                <AvatarFallback className="bg-primary text-white font-bold">{user?.email?.[0].toUpperCase() || "AD"}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-bold text-white truncate">{user?.displayName || user?.email?.split('@')[0] || "Citizen Admin"}</span>
                <span className="text-[10px] font-black tracking-widest text-white/40 truncate uppercase">{isAdmin ? "Admin Access" : "Level 10 Access"}</span>
              </div>
              <button onClick={handleLogout} className="ml-auto p-2 hover:bg-white/10 rounded-xl group-data-[collapsible=icon]:hidden transition-colors">
                <LogOut className="h-5 w-5 text-white/40" />
              </button>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
