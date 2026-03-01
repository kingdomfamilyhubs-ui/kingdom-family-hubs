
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
  Users,
  MessageCircle,
  Crown,
  LayoutGrid,
  Calendar,
  Target,
  ScrollText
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
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { signOut } from "firebase/auth";
import { doc } from "firebase/firestore";

const navItems = [
  { icon: LayoutDashboard, label: "Citizen Feed", href: "/dashboard" },
  { icon: Target, label: "Leadership Hub", href: "/dashboard/leadership" },
  { icon: ScrollText, label: "The Mandate", href: "/dashboard/mandate" },
  { icon: MessageCircle, label: "Signal Hub", href: "/dashboard/communications" },
  { icon: Shield, label: "The War Room", href: "/dashboard/prayer-wall" },
  { icon: BookOpen, label: "The Academy", href: "/dashboard/academy" },
  { icon: Globe, label: "Hub Network", href: "/dashboard/hubs" },
  { icon: Radio, label: "Briefing Room", href: "/dashboard/meetings" },
  { icon: Wallet, label: "Stewardship", href: "/dashboard/giving" },
];

const leadershipItems = [
  { icon: Crown, label: "Mantle Alignment", href: "/dashboard/mentorship" },
  { icon: ShieldCheck, label: "Accountability", href: "/dashboard/leadership/accountability" },
  { icon: Calendar, label: "Global Calendar", href: "/dashboard/leadership/calendar" },
  { icon: LayoutGrid, label: "Church Programs", href: "/dashboard/leadership/programs" },
];

const toolItems = [
  { icon: Sparkles, label: "Intelligence AI", href: "/dashboard/ai-assistant" },
];

const adminItems = [
  { icon: ShieldCheck, label: "Citizen Registry", href: "/dashboard/admin/users" },
  { icon: Settings, label: "Module Command", href: "/dashboard/admin/academy" },
  { icon: Crown, label: "Mentorship Command", href: "/dashboard/admin/mentorship" },
];

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com"];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

export function DashboardSidebar() {
  const pathname = usePathname();
  const auth = useAuth();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { setOpenMobile } = useSidebar();

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || 
                  checkIsAdmin(profile?.email, profile?.phoneNumber);

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    setOpenMobile(false);
    router.push("/");
  };

  const handleNavClick = () => {
    setOpenMobile(false);
  };

  const displayName = profile?.username || profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";
  const profilePhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`;

  return (
    <Sidebar variant="sidebar" collapsible="offcanvas" className="border-r border-white/5">
      <SidebarHeader className="h-24 flex items-center px-6 bg-sidebar">
        <Link 
          href="/dashboard" 
          className="flex items-center gap-4 transition-all duration-300 hover:opacity-80"
          onClick={handleNavClick}
        >
          <div className="w-11 h-11 rounded-2xl bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/20 ring-4 ring-primary/10">
            <Users className="h-6 w-6" />
          </div>
          <div className="flex flex-col leading-[0.8]">
            <span className="font-headline font-black text-xl italic tracking-tighter text-white uppercase">
              FAMILY HUB
            </span>
            <span className="text-[9px] font-black tracking-[0.4em] text-primary uppercase mt-1.5">
              GIFGC MANDATE
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-4 pt-6 bg-sidebar">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-black tracking-[0.25em] text-white/30 uppercase mb-4 px-2">
            Main Command
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href} className="mb-2">
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={item.label}
                    className="h-12 rounded-2xl px-4 hover:bg-white/[0.03] data-[active=true]:bg-primary data-[active=true]:text-white data-[active=true]:shadow-lg data-[active=true]:shadow-primary/10 group transition-all"
                  >
                    <Link href={item.href} className="flex items-center gap-3" onClick={handleNavClick}>
                      <item.icon className={`h-5 w-5 transition-opacity ${pathname === item.href ? 'opacity-100' : 'opacity-40 group-hover:opacity-100'}`} />
                      <span className="font-bold text-sm tracking-tight">{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="bg-white/5 my-6 mx-2" />

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-black tracking-[0.25em] text-primary uppercase mb-4 px-2">
            Leadership Command
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {leadershipItems.map((item) => (
                <SidebarMenuItem key={item.href} className="mb-2">
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={item.label}
                    className="h-12 rounded-2xl px-4 hover:bg-white/[0.03] data-[active=true]:bg-primary data-[active=true]:text-white group transition-all"
                  >
                    <Link href={item.href} className="flex items-center gap-3" onClick={handleNavClick}>
                      <item.icon className={`h-5 w-5 transition-opacity ${pathname === item.href ? 'opacity-100' : 'opacity-40 group-hover:opacity-100'}`} />
                      <span className="font-bold text-sm tracking-tight">{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="bg-white/5 my-6 mx-2" />

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-black tracking-[0.25em] text-white/30 uppercase mb-4 px-2">
            Citizen Support
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {toolItems.map((item) => (
                <SidebarMenuItem key={item.href} className="mb-2">
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={item.label}
                    className="h-12 rounded-2xl px-4 hover:bg-white/[0.03] data-[active=true]:bg-primary data-[active=true]:text-white group transition-all"
                  >
                    <Link href={item.href} className="flex items-center gap-3" onClick={handleNavClick}>
                      <item.icon className={`h-5 w-5 transition-opacity ${pathname === item.href ? 'opacity-100' : 'opacity-40 group-hover:opacity-100'}`} />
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
            <SidebarSeparator className="bg-white/5 my-6 mx-2" />
            <SidebarGroup>
              <SidebarGroupLabel className="text-[10px] font-black tracking-[0.25em] text-primary/40 uppercase mb-4 px-2">
                High Command
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {adminItems.map((item) => (
                    <SidebarMenuItem key={item.href} className="mb-2">
                      <SidebarMenuButton
                        asChild
                        isActive={pathname === item.href}
                        tooltip={item.label}
                        className="h-12 rounded-2xl px-4 hover:bg-white/[0.03] data-[active=true]:bg-primary data-[active=true]:text-white group transition-all"
                      >
                        <Link href={item.href} className="flex items-center gap-3" onClick={handleNavClick}>
                          <item.icon className={`h-5 w-5 transition-opacity ${pathname === item.href ? 'opacity-100' : 'opacity-40 group-hover:opacity-100'}`} />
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
            <div className="flex items-center gap-4 px-2">
              <Avatar 
                className="h-10 w-10 ring-2 ring-primary/20 shadow-lg cursor-pointer"
                onClick={() => {
                  handleNavClick();
                  router.push('/dashboard/profile');
                }}
              >
                <AvatarImage src={profilePhoto} />
                <AvatarFallback className="bg-primary text-white font-black text-xs">{displayName[0]?.toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-black text-white truncate uppercase tracking-tight">{displayName}</span>
                <span className="text-[9px] font-black tracking-widest text-white/30 truncate uppercase mt-0.5">{profile?.roleId || (isAdmin ? "High Command" : "Citizen")}</span>
              </div>
              <button 
                onClick={handleLogout} 
                className="ml-auto p-2.5 hover:bg-white/5 rounded-xl transition-colors text-white/20 hover:text-red-500"
                title="Terminate Session"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
