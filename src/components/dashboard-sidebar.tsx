
"use client";

import * as React from "react";
import Link from "next/link";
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
  Layout,
  ArrowRight,
  Wifi,
  Tv,
  HelpCircle,
  Activity,
  Mic,
  Search,
  LayoutGrid,
  FileText,
  Star,
  Compass,
  ArrowUpRight,
  FileBox,
  Box,
  ShoppingBag,
  BabyIcon,
  Smile,
  User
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
      title: "Ministry Management",
      perspectives: ["CHURCH", "HUB"],
      items: [
        { name: "Ministries Hub", href: "/dashboard/ministries", icon: LayoutGrid, perspectives: ["CHURCH", "HUB"] },
        { name: "Adult Ministry", href: "/dashboard/ministries/adult", icon: User, perspectives: ["CHURCH", "HUB"] },
        { name: "Youth Ministry", href: "/dashboard/ministries/youth", icon: Smile, perspectives: ["CHURCH", "HUB"] },
        { name: "Kids Ministry", href: "/dashboard/ministries/kids", icon: BabyIcon, perspectives: ["CHURCH", "HUB"] },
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
        { name: "live_streams", href: "/dashboard/live", icon: Wifi, perspectives: ["CHURCH", "HUB"] },
        { name: "royal_life_tv", href: "/dashboard/tv", icon: Tv, perspectives: ["CHURCH", "HUB"] },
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
      perspectives: ["CHURCH", "HUB"],
      items: [
        { name: "home_feed", href: "/dashboard/feed", icon: Home, perspectives: ["CHURCH", "HUB"] },
        { name: "local_hubs", href: "/dashboard/hubs", icon: MapPin, perspectives: ["CHURCH", "HUB"] },
        { name: "bible_study", href: "/dashboard/bible-study", icon: BookMarked, perspectives: ["CHURCH", "HUB"] },
        { name: "mentorship", href: "/dashboard/mentorship", icon: Crown, perspectives: ["CHURCH", "HUB"] },
        { name: "stewardship", href: "/dashboard/giving", icon: Wallet, perspectives: ["CHURCH", "HUB"] },
        { name: "messages", href: "/dashboard/communications", icon: MessageSquare, perspectives: ["CHURCH", "HUB"] },
        { name: "academy", href: "/dashboard/academy", icon: GraduationCap, perspectives: ["CHURCH", "HUB"] },
        { name: "digital_store", href: "/dashboard/store", icon: ShoppingBag, perspectives: ["CHURCH", "HUB"] },
        { name: "global_library", href: "/dashboard/library", icon: Library, perspectives: ["CHURCH", "HUB"] },
        { name: "kids_ministry", href: "/dashboard/kids", icon: Gamepad2, perspectives: ["CHURCH", "HUB"] },
      ]
    },
    {
        title: "Administration",
        perspectives: ["CHURCH", "HUB"],
        items: [
          { name: "command_center", href: "/dashboard/admin/command-center", icon: Layout, perspectives: ["CHURCH", "HUB"] },
          { name: "treasury", href: "/dashboard/admin/treasury", icon: Wallet, perspectives: ["CHURCH", "HUB"] },
          { name: "grid_security", href: "/dashboard/admin/security", icon: Lock, perspectives: ["CHURCH", "HUB"] },
          { name: "membership_review", href: "/dashboard/admin/membership", icon: Crown, perspectives: ["CHURCH", "HUB"] },
          { name: "visitor_management", href: "/dashboard/admin/visitors", icon: ClipboardList, perspectives: ["CHURCH", "HUB"] },
          { name: "ministry_requests_admin", href: "/dashboard/admin/ministry-requests", icon: Heart, perspectives: ["CHURCH", "HUB"] },
          { name: "followup_management", href: "/dashboard/admin/follow-up", icon: Activity, perspectives: ["CHURCH", "HUB"] },
          { name: "citizenship_registry", href: "/dashboard/admin/users", icon: UserCheck, perspectives: ["CHURCH", "HUB"] },
          { name: "academy_admin", href: "/dashboard/admin/academy", icon: Settings, perspectives: ["CHURCH", "HUB"] },
          { name: "mentorship_admin", href: "/dashboard/admin/mentorship", icon: Crown, perspectives: ["CHURCH", "HUB"] },
          { name: "warfare_training_admin", href: "/dashboard/admin/warfare", icon: Swords, perspectives: ["CHURCH", "HUB"] },
          { name: "audio_vault_admin", href: "/dashboard/admin/audio-vault", icon: Volume2, perspectives: ["CHURCH", "HUB"] },
          { name: "podcast_admin", href: "/dashboard/admin/podcasts", icon: Headphones, perspectives: ["CHURCH", "HUB"] },
          { name: "devotional_admin", href: "/dashboard/admin/devotionals", icon: Zap, perspectives: ["CHURCH", "HUB"] },
          { name: "preaching_admin", href: "/dashboard/admin/preachings", icon: MicVocal, perspectives: ["CHURCH", "HUB"] },
          { name: "global_library_admin", href: "/dashboard/admin/vault", icon: Library, perspectives: ["CHURCH", "HUB"] },
          { name: "live_streams_admin", href: "/dashboard/live/host", icon: Radio, perspectives: ["CHURCH", "HUB"] },
          { name: "broadcasting_admin", href: "/dashboard/admin/broadcasting", icon: Tv, perspectives: ["CHURCH", "HUB"] },
          { name: "support_signals_admin", href: "/dashboard/admin/support", icon: HelpCircle, perspectives: ["CHURCH", "HUB"] },
        ]
    }
  ];

  const displayName = profile?.fullName || user?.displayName || "Member";

  return (
    <Sidebar className="border-r border-white/5 bg-sidebar text-sidebar-foreground sidebar-grid-pattern shadow-2xl">
      <SidebarHeader className="h-24 flex items-center px-8 border-b border-white/5 bg-sidebar">
        <Link href="/dashboard" className="flex items-center gap-4 hover:opacity-80 transition-all" onClick={() => setOpenMobile(false)}>
          <div className="w-12 h-12 flex items-center justify-center shrink-0">
            {logoUrl ? (
              <img src={logoUrl} className="h-full w-auto object-contain drop-shadow-xl" alt="Logo" />
            ) : (
              <Users className="h-8 w-8 text-accent" />
            )}
          </div>
          <div className="flex flex-col leading-none">
            <h1 className="text-xl font-headline text-white uppercase leading-none italic font-black tracking-tighter">Family Hubs</h1>
            <span className="text-[7px] font-black text-accent uppercase tracking-[0.4em] mt-1.5">Sovereign Protocol</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-4 pt-8 scrollbar-hide bg-transparent">
        {MENU.map((section, i) => {
          if (!section.perspectives.includes(perspective)) return null;
          if (section.title === "Administration" && !isAdmin) return null;

          return (
            <Collapsible key={i} defaultOpen className="group/collapsible mb-6">
              <SidebarGroup className="p-0">
                <CollapsibleTrigger asChild>
                  <SidebarGroupLabel className="flex w-full items-center justify-between text-[10px] font-black tracking-[0.4em] text-white/40 uppercase cursor-pointer hover:text-accent transition-colors px-4 mb-4">
                    {section.title}
                    <ChevronDown className="h-3 w-3 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                  </SidebarGroupLabel>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarGroupContent className="pt-2">
                    <SidebarMenu>
                      {section.items.map((item) => {
                        const isActive = pathname === item.href;
                        if (!item.perspectives.includes(perspective)) return null;

                        return (
                          <SidebarMenuItem key={item.name} className="px-1 mb-1">
                            <SidebarMenuButton
                              asChild
                              isActive={isActive}
                              className={cn(
                                "h-11 rounded-xl px-4 transition-all duration-500 group relative bg-transparent border border-transparent",
                                "hover:bg-white/5 text-white/60 hover:text-white hover:border-white/5",
                                isActive ? "bg-primary text-white font-bold border-primary shadow-xl" : ""
                              )}
                            >
                                <Link href={item.href} className="flex items-center gap-4" onClick={() => setOpenMobile(false)}>
                                  <item.icon className={cn("h-4.5 w-4.5 transition-transform duration-500 group-hover:scale-110", isActive ? "text-accent" : "opacity-30 group-hover:opacity-100")} />
                                  <span className="text-xs font-medium tracking-tight truncate uppercase italic flex-1">{t(item.name)}</span>
                                  {isActive && <div className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse shadow-[0_0_10px_#ff8c00]" />}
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

      <SidebarFooter className="border-t border-white/5 p-6 bg-black/20">
        <div className="flex items-center gap-4">
          <div className="relative cursor-pointer group" onClick={() => router.push(`/dashboard/user/${user?.uid}`)}>
            <SmartAvatar src={profile?.photoURL} fallback={displayName[0]?.toUpperCase()} className="h-11 w-11 rounded-2xl ring-2 ring-white/10 group-hover:ring-accent transition-all shadow-xl" />
            <div className="absolute -bottom-1 -right-1 h-3.5 w-3.5 bg-emerald-500 rounded-full border-4 border-sidebar-background shadow-lg" />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-white uppercase italic tracking-tight leading-none truncate">
                {displayName}
              </span>
            </div>
            <span className="text-[8px] font-black text-accent/60 truncate uppercase mt-1.5 tracking-widest">{isAdmin ? "Admin" : (profile?.accountType || "Citizen")}</span>
          </div>
          <button 
            onClick={handleLogout} 
            className="p-2.5 bg-white/5 hover:bg-red-500/20 rounded-xl transition-all text-white/20 hover:text-red-500 shadow-inner"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
