"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Tv,
  Network,
  GraduationCap,
  MessageCircle,
  ScrollText,
  UserPlus,
  Target,
  Crown,
  ShieldCheck,
  Calendar,
  LayoutGrid,
  Wallet,
  Settings,
  MonitorPlay,
  Users,
  ChevronDown,
  LogOut,
  Radio,
  TrendingUp,
  ShieldAlert,
  UserCheck,
  BookOpen,
  PieChart,
  Shield,
  MapPin,
  FileText,
  Scale,
  Sitemap
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { signOut } from "firebase/auth";
import { doc } from "firebase/firestore";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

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

  const menu = [
    {
      title: "Main Menu",
      items: [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { name: "Our Vision", href: "/dashboard/mandate", icon: Target },
        { name: "Community Feed", href: "/dashboard/feed", icon: ScrollText },
        { name: "Prayer Wall", href: "/dashboard/prayer-wall", icon: Shield },
        { name: "Growth Progress", href: "/dashboard/growth", icon: TrendingUp },
        { name: "Live Stream", href: "/dashboard/live", icon: Radio },
        { name: "Royal Life TV", href: "https://royallifetelevision.online.church/", icon: Tv, external: true },
      ],
    },
    {
      title: "Community",
      items: [
        { name: "Local Hubs", href: "/dashboard/hubs", icon: MapPin },
        { name: "Digital Groups", href: "/dashboard/communities", icon: Network },
        { name: "Visitor Portal", href: "/dashboard/visitors", icon: UserPlus },
        { name: "Academy", href: "/dashboard/academy", icon: GraduationCap },
        { name: "Messages", href: "/dashboard/communications", icon: MessageCircle },
      ],
    },
    {
      title: "Leadership",
      items: [
        { name: "Leadership Hub", href: "/dashboard/leadership", icon: Target },
        { name: "Mentorship", href: "/dashboard/mentorship", icon: Crown },
        { name: "Accountability", href: "/dashboard/leadership/accountability", icon: ShieldCheck },
      ],
    },
    {
      title: "Operations",
      items: [
        { name: "Calendar", href: "/dashboard/leadership/calendar", icon: Calendar },
        { name: "Programs", href: "/dashboard/leadership/programs", icon: LayoutGrid },
        { name: "Giving", href: "/dashboard/giving", icon: Wallet },
        { name: "Treasury", href: "/dashboard/treasury", icon: PieChart },
      ],
    },
    {
      title: "Administration",
      role: "admin",
      items: [
        { name: "Member Registry", href: "/dashboard/admin/users", icon: UserCheck },
        { name: "Visitor Management", href: "/dashboard/admin/visitors", icon: ShieldAlert },
        { name: "Academy Management", href: "/dashboard/admin/academy", icon: Settings },
        { name: "Mentorship Admin", href: "/dashboard/admin/mentorship", icon: Crown },
        { name: "Meeting Formats", href: "/dashboard/admin/leadership", icon: MonitorPlay },
      ],
    },
  ];

  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Member";
  const profilePhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`;

  return (
    <Sidebar className="border-r border-white/5 bg-[#0f172a] text-white">
      <SidebarHeader className="h-24 flex items-center px-6 border-b border-white/5">
        <Link href="/dashboard" className="flex items-center gap-4 hover:opacity-80 transition-all" onClick={() => setOpenMobile(false)}>
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/20">
            <Users className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-none">
            <h1 className="text-xl font-headline font-black italic tracking-tighter text-white uppercase leading-none">
              Family Hubs
            </h1>
            <span className="text-[7px] font-bold text-primary uppercase tracking-[0.3em] mt-1.5 whitespace-nowrap">Connect. Grow. Lead. Together.</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-4 pt-8 scrollbar-hide">
        {menu.map((section, i) => {
          if (section.role === "admin" && !isAdmin) return null;

          return (
            <Collapsible key={i} defaultOpen className="group/collapsible mb-6">
              <SidebarGroup className="p-0">
                <CollapsibleTrigger asChild>
                  <SidebarGroupLabel className="flex w-full items-center justify-between text-[10px] font-black tracking-[0.4em] text-primary/60 uppercase cursor-pointer hover:text-primary transition-colors px-4 mb-3">
                    {section.title}
                    <ChevronDown className="h-3 w-3 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                  </SidebarGroupLabel>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarGroupContent className="pt-1">
                    <SidebarMenu>
                      {section.items.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                          <SidebarMenuItem key={item.name} className="px-2 mb-1">
                            <SidebarMenuButton
                              asChild
                              isActive={isActive}
                              className={cn(
                                "h-11 rounded-xl px-4 transition-all duration-300 group relative",
                                "hover:bg-white/5 text-white/70 hover:text-white",
                                isActive ? "bg-primary text-white shadow-lg shadow-primary/20" : ""
                              )}
                            >
                              {item.external ? (
                                <a href={item.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3">
                                  <item.icon className={cn("h-4 w-4 transition-transform group-hover:scale-110", isActive ? "opacity-100" : "opacity-40")} />
                                  <span className="font-bold text-sm tracking-tight truncate uppercase italic">{item.name}</span>
                                </a>
                              ) : (
                                <Link href={item.href} className="flex items-center gap-3" onClick={() => setOpenMobile(false)}>
                                  <item.icon className={cn("h-4 w-4 transition-transform group-hover:scale-110", isActive ? "opacity-100" : "opacity-40 group-hover:opacity-100")} />
                                  <span className="font-bold text-sm tracking-tight truncate uppercase italic">{item.name}</span>
                                </Link>
                              )}
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </CollapsibleContent>
              </SidebarGroup>
            </Collapsible>
          );
        })}
      </SidebarContent>

      <SidebarFooter className="border-t border-white/5 p-6 bg-black/20">
        <div className="flex items-center gap-4">
          <div className="relative cursor-pointer group" onClick={() => router.push('/dashboard/profile')}>
            <Avatar className="h-10 w-10 ring-2 ring-primary/20 group-hover:ring-primary transition-all shadow-lg">
              <AvatarImage src={profilePhoto} className="object-cover" />
              <AvatarFallback className="bg-primary text-white font-black text-xs">{displayName[0]?.toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-emerald-500 rounded-full border-2 border-[#0f172a]" />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-sm font-black text-white truncate uppercase italic tracking-tight leading-none">{displayName.split(' ')[0]}</span>
            <span className="text-[8px] font-black text-primary/60 truncate uppercase mt-1 tracking-widest">{profile?.roleId || (isAdmin ? "Admin" : "Member")}</span>
          </div>
          <button 
            onClick={handleLogout} 
            className="p-2.5 bg-white/5 hover:bg-red-500/20 rounded-xl transition-all text-white/20 hover:text-red-500 group"
            title="Logout"
          >
            <LogOut className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}