
"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Tv,
  Network,
  GraduationCap,
  MessageSquare,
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
  Waypoints,
  Home,
  BookMarked,
  Sparkles,
  ShoppingBag,
  Library,
  Gamepad2,
  Book,
  Swords,
  HelpCircle,
  Zap,
  Headphones,
  Mic,
  Heart,
  Flame,
  Globe,
  Activity,
  Lock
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
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { signOut } from "firebase/auth";
import { doc } from "firebase/firestore";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { SmartAvatar } from "@/components/smart-avatar";
import { cn } from "@/lib/utils";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];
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
                  checkIsAdmin(profile?.email, profile?.phoneNumber) ||
                  profile?.roleId === "Admin" || 
                  profile?.roleId === "High Command";

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    setOpenMobile(false);
    router.push("/");
  };

  const menu = [
    {
      title: "The Mandate",
      items: [
        { name: "Home Feed", href: "/dashboard/feed", icon: Home },
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { name: "Our Vision", href: "/dashboard/mandate", icon: Target },
        { name: "Community Guidelines", href: "/dashboard/guidelines", icon: ShieldCheck },
        { name: "Operations Manual", href: "/dashboard/manual", icon: BookMarked },
        { name: "My Progress", href: "/dashboard/growth", icon: TrendingUp },
        { name: "FAQ Protocol", href: "/dashboard/faq", icon: HelpCircle },
      ],
    },
    {
      title: "Prophetic Frequency",
      items: [
        { name: "Briefing Room", href: "/dashboard/meetings/global-briefing", icon: MonitorPlay },
        { name: "Healing Stream", href: "/dashboard/healing", icon: Heart },
        { name: "Daily Devotional", href: "/dashboard/devotional", icon: Zap },
        { name: "Spirit Life Bible", href: "/dashboard/bible", icon: Book },
        { name: "Prophetic Decrees", href: "/dashboard/affirmations", icon: Sparkles },
        { name: "Interactive Prayers", href: "/dashboard/interactive-prayers", icon: Flame },
        { name: "Prayer Wall", href: "/dashboard/prayer-wall", icon: Shield },
        { name: "Live Streams", href: "/dashboard/live", icon: Radio },
        { name: "Royal Life TV", href: "/dashboard/tv", icon: Tv },
      ],
    },
    {
      title: "Territorial Sectors",
      items: [
        { name: "Local Hubs", href: "/dashboard/hubs", icon: MapPin },
        { name: "Connect Groups", href: "/dashboard/communities", icon: Network },
        { name: "Bible Study", href: "/dashboard/bible-study", icon: BookMarked },
        { name: "Prophetic Pods", href: "/dashboard/podcasts", icon: Headphones },
        { name: "Kids Ministry", href: "/dashboard/kids", icon: Gamepad2 },
      ],
    },
    {
      title: "Mastery & Alignment",
      items: [
        { name: "Visitor Portal", href: "/dashboard/visitors", icon: UserPlus },
        { name: "Academy", href: "/dashboard/academy", icon: GraduationCap },
        { name: "Digital Store", href: "/dashboard/store", icon: ShoppingBag },
        { name: "Global Library", href: "/dashboard/library", icon: Library },
        { name: "Messages", href: "/dashboard/communications", icon: MessageSquare },
      ],
    },
    {
      title: "Apostolic Oversight",
      items: [
        { name: "Leadership Hub", href: "/dashboard/leadership", icon: ShieldCheck },
        { name: "Warfare Training", href: "/dashboard/warfare", icon: Swords },
        { name: "Mentorship", href: "/dashboard/mentorship", icon: Crown },
        { name: "Accountability", href: "/dashboard/leadership/accountability", icon: Activity },
      ],
    },
    {
      title: "Logistics & Grid",
      items: [
        { name: "Calendar", href: "/dashboard/leadership/calendar", icon: Calendar },
        { name: "Programs", href: "/dashboard/leadership/programs", icon: LayoutGrid },
        { name: "Stewardship", href: "/dashboard/giving", icon: Wallet },
        { name: "Treasury", href: "/dashboard/treasury", icon: PieChart },
      ],
    },
    {
      title: "High Command",
      role: "admin",
      items: [
        { name: "Grid Security", href: "/dashboard/admin/security", icon: Lock },
        { name: "Citizenship Registry", href: "/dashboard/admin/users", icon: UserCheck },
        { name: "Devotional Admin", href: "/dashboard/admin/devotionals", icon: Zap },
        { name: "Visitor Admin", href: "/dashboard/admin/visitors", icon: ShieldAlert },
        { name: "Academy Admin", href: "/dashboard/admin/academy", icon: Settings },
        { name: "Podcast Studio", href: "/dashboard/admin/podcasts", icon: Mic },
        { name: "Mentorship Admin", href: "/dashboard/admin/mentorship", icon: Crown },
        { name: "Library Admin", href: "/dashboard/admin/vault", icon: Library },
        { name: "Live Broadcast Admin", href: "/dashboard/admin/live", icon: Radio },
        { name: "Broadcasting Suite", href: "/dashboard/admin/broadcasting", icon: Tv },
        { name: "Meetings Admin", href: "/dashboard/admin/leadership", icon: MonitorPlay },
      ],
    },
  ];

  const displayName = profile?.fullName ? `${profile.title || 'Saint'} ${profile.fullName}` : (user?.displayName || "Member");

  return (
    <Sidebar className="border-r border-white/5 bg-sidebar text-sidebar-foreground sidebar-grid-pattern">
      <SidebarHeader className="h-20 flex items-center px-6 border-b border-white/5 bg-transparent">
        <Link href="/dashboard" className="flex items-center gap-3 hover:opacity-80 transition-all" onClick={() => setOpenMobile(false)}>
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white shadow-lg">
            <Users className="h-4 w-4" />
          </div>
          <div className="flex flex-col leading-none">
            <h1 className="text-lg font-headline text-white uppercase leading-none italic font-black">
              Family Hubs
            </h1>
            <span className="text-[6px] font-bold text-accent uppercase tracking-[0.2em] mt-1 whitespace-nowrap">Global Network</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-3 pt-6 scrollbar-hide bg-transparent">
        {menu.map((section, i) => {
          if (section.role === "admin" && !isAdmin) return null;

          return (
            <Collapsible key={i} defaultOpen className="group/collapsible mb-4">
              <SidebarGroup className="p-0">
                <CollapsibleTrigger asChild>
                  <SidebarGroupLabel className="flex w-full items-center justify-between text-[9px] font-black tracking-[0.3em] text-white/40 uppercase cursor-pointer hover:text-accent transition-colors px-4 mb-2">
                    {section.title}
                    <ChevronDown className="h-2.5 w-2.5 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                  </SidebarGroupLabel>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarGroupContent className="pt-1">
                    <SidebarMenu>
                      {section.items.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                          <SidebarMenuItem key={item.name} className="px-1 mb-0.5">
                            <SidebarMenuButton
                              asChild
                              isActive={isActive}
                              className={cn(
                                "h-10 rounded-lg px-4 transition-all duration-300 group relative bg-transparent",
                                "hover:bg-white/5 text-white/60 hover:text-accent",
                                isActive ? "bg-accent/10 text-accent font-bold" : ""
                              )}
                            >
                                <Link href={item.href} className="flex items-center gap-3" onClick={() => setOpenMobile(false)}>
                                  <item.icon className={cn("h-4 w-4 transition-transform group-hover:scale-110", isActive ? "opacity-100" : "opacity-30 group-hover:opacity-100")} />
                                  <span className="text-xs tracking-tight truncate uppercase italic">{item.name}</span>
                                </Link>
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

      <SidebarFooter className="border-t border-white/5 p-5 bg-black/20">
        <div className="flex items-center gap-3">
          <div className="relative cursor-pointer group" onClick={() => router.push('/dashboard/profile')}>
            <SmartAvatar src={profile?.photoURL} fallback={displayName[0]?.toUpperCase()} className="h-9 w-9 rounded-xl ring-1 ring-white/10 group-hover:ring-accent transition-all" />
            <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 bg-emerald-500 rounded-full border-2 border-sidebar-background" />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-xs font-black text-white uppercase italic tracking-tight leading-none truncate">
              {displayName}
            </span>
            <span className="text-[7px] font-black text-accent/60 truncate uppercase mt-1 tracking-widest">{profile?.roleId === "High Command" ? "Admin" : (profile?.roleId || "Member")}</span>
          </div>
          <button 
            onClick={handleLogout} 
            className="p-2 bg-white/5 hover:bg-red-500/20 rounded-lg transition-all text-white/20 hover:text-red-500"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
