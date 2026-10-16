"use client";

import * as React from "react";
import Link from "next/navigation";
import { usePathname, useRouter } from "next/navigation";
import {
  Users,
  ChevronDown,
  LogOut,
  Target,
  ShieldCheck,
  BookMarked,
  MapPin,
  UserPlus,
  Heart,
  Waypoints,
  GraduationCap,
  Globe,
  Home,
  Volume2,
  MicVocal,
  Zap,
  Book,
  Sparkles,
  Flame,
  Shield,
  MonitorPlay,
  Library,
  MessageSquare,
  Crown,
  ClipboardList,
  UserCheck,
  Settings,
  Lock,
  Headphones,
  Gamepad2,
  Swords,
  Wallet,
  Banknote,
  Radio,
  Layout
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
import { useTranslation } from "@/context/LanguageContext";
import { useResolvedMedia } from "@/lib/media-vault";
import { usePerspective, Perspective } from "@/context/PerspectiveContext";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface MenuItem {
  name: string;
  href: string;
  icon: any;
  perspectives: Perspective[];
}

interface MenuSection {
  title: string;
  perspectives: Perspective[];
  items: MenuItem[];
}

export function DashboardSidebar() {
  const pathname = usePathname();
  const auth = useAuth();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { setOpenMobile } = useSidebar();
  const { t } = useTranslation();
  const { perspective, isAdmin } = usePerspective();

  const profileRef = useMemoFirebase(() => 
    (user && firestore) ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  const logoUrl = useResolvedMedia(landingSettings?.logoImageUrl);

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    setOpenMobile(false);
    router.push("/");
  };

  const MENU: MenuSection[] = [
    {
      title: "Visitor Centre",
      perspectives: ["VISITOR"],
      items: [
        { name: "visitor_home", href: "/dashboard/visitor-centre", icon: MapPin, perspectives: ["VISITOR"] },
        { name: "register_visitor", href: "/dashboard/visitor-centre/register", icon: UserPlus, perspectives: ["VISITOR"] },
        { name: "my_care_team", href: "/dashboard/visitor-centre/care-team", icon: Heart, perspectives: ["VISITOR"] },
        { name: "my_journey", href: "/dashboard/visitor-centre/journey", icon: Waypoints, perspectives: ["VISITOR"] },
        { name: "foundation_class", href: "/dashboard/visitor-centre/foundation", icon: GraduationCap, perspectives: ["VISITOR"] },
        { name: "international_visitors", href: "/dashboard/visitor-centre/international", icon: Globe, perspectives: ["VISITOR"] },
      ]
    },
    {
      title: "Mandate",
      perspectives: ["CHURCH"],
      items: [
        { name: "our_vision", href: "/dashboard/mandate", icon: Target, perspectives: ["CHURCH"] },
        { name: "community_guidelines", href: "/dashboard/guidelines", icon: ShieldCheck, perspectives: ["CHURCH"] },
        { name: "operations_manual", href: "/dashboard/manual", icon: BookMarked, perspectives: ["CHURCH"] },
      ]
    },
    {
      title: "Prophetic Frequency",
      perspectives: ["CHURCH", "HUB"],
      items: [
        { name: "briefing_room", href: "/dashboard/meetings/global-briefing", icon: MonitorPlay, perspectives: ["CHURCH", "HUB"] },
        { name: "acoustic_vault", href: "/dashboard/audio-vault", icon: Volume2, perspectives: ["CHURCH", "HUB"] },
        { name: "preaching_archive", href: "/dashboard/preachings", icon: MicVocal, perspectives: ["CHURCH", "HUB"] },
        { name: "healing_stream", href: "/dashboard/healing", icon: Heart, perspectives: ["CHURCH", "HUB"] },
        { name: "daily_devotional", href: "/dashboard/devotional", icon: Zap, perspectives: ["CHURCH", "HUB"] },
        { name: "spirit_life_bible", href: "/dashboard/bible", icon: Book, perspectives: ["CHURCH", "HUB"] },
        { name: "prophetic_decrees", href: "/dashboard/affirmations", icon: Sparkles, perspectives: ["CHURCH", "HUB"] },
        { name: "interactive_prayers", href: "/dashboard/interactive-prayers", icon: Flame, perspectives: ["CHURCH", "HUB"] },
        { name: "prayer_wall", href: "/dashboard/prayer-wall", icon: Shield, perspectives: ["CHURCH", "HUB"] },
      ]
    },
    {
      title: "Community",
      perspectives: ["HUB"],
      items: [
        { name: "home_feed", href: "/dashboard/feed", icon: Home, perspectives: ["HUB"] },
        { name: "local_hubs", href: "/dashboard/hubs", icon: MapPin, perspectives: ["HUB"] },
        { name: "messages", href: "/dashboard/communications", icon: MessageSquare, perspectives: ["HUB"] },
        { name: "academy", href: "/dashboard/academy", icon: GraduationCap, perspectives: ["HUB"] },
      ]
    },
    {
        title: "Administration",
        perspectives: ["CHURCH", "HUB"],
        items: [
          { name: "command_center", href: "/dashboard/admin/command-center", icon: Layout, perspectives: ["CHURCH", "HUB"] },
          { name: "grid_security", href: "/dashboard/admin/security", icon: Lock, perspectives: ["CHURCH", "HUB"] },
          { name: "membership_review", href: "/dashboard/admin/membership", icon: Crown, perspectives: ["CHURCH", "HUB"] },
          { name: "visitor_management", href: "/dashboard/admin/visitors", icon: ClipboardList, perspectives: ["CHURCH", "HUB"] },
          { name: "citizenship_registry", href: "/dashboard/admin/users", icon: UserCheck, perspectives: ["CHURCH", "HUB"] },
          { name: "academy_admin", href: "/dashboard/admin/academy", icon: Settings, perspectives: ["CHURCH", "HUB"] },
          { name: "live_streams_admin", href: "/dashboard/admin/live", icon: Radio, perspectives: ["CHURCH", "HUB"] },
        ]
    }
  ];

  const displayName = profile?.fullName || user?.displayName || "Member";

  return (
    <Sidebar className="border-r border-white/5 bg-sidebar text-sidebar-foreground sidebar-grid-pattern">
      <SidebarHeader className="h-20 flex items-center px-6 border-b border-white/5 bg-sidebar">
        <Link href="/dashboard" className="flex items-center gap-3 hover:opacity-80 transition-all" onClick={() => setOpenMobile(false)}>
          <div className="w-10 h-10 flex items-center justify-center shrink-0">
            {logoUrl ? (
              <img src={logoUrl} className="h-full w-auto object-contain" alt="Logo" />
            ) : (
              <Users className="h-6 w-6 text-accent" />
            )}
          </div>
          <div className="flex flex-col leading-none">
            <h1 className="text-lg font-headline text-white uppercase leading-none italic font-black">Family Hubs</h1>
            <span className="text-[6px] font-bold text-accent uppercase tracking-widest mt-1">Official App</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-3 pt-6 scrollbar-hide bg-transparent">
        {MENU.map((section, i) => {
          if (!section.perspectives.includes(perspective)) return null;
          if (section.title === "Administration" && !isAdmin) return null;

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
                                  <span className="text-xs tracking-tight truncate uppercase italic flex-1">{t(item.name)}</span>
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
          <div className="relative cursor-pointer group" onClick={() => router.push(`/dashboard/user/${user?.uid}`)}>
            <SmartAvatar src={profile?.photoURL} fallback={displayName[0]?.toUpperCase()} className="h-9 w-9 rounded-xl ring-1 ring-white/10 group-hover:ring-accent transition-all" />
            <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 bg-emerald-500 rounded-full border-2 border-sidebar-background" />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-white uppercase italic tracking-tight leading-none truncate">
                {displayName}
              </span>
              {isAdmin && <Badge className="bg-primary text-white border-none text-[5px] px-1 py-0 rounded-full shrink-0">HQ</Badge>}
            </div>
            <span className="text-[7px] font-black text-accent/60 truncate uppercase mt-1 tracking-widest">{isAdmin ? "High Command" : (profile?.accountType || "Citizen")}</span>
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
