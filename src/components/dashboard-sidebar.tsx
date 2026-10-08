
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
  Mic2,
  Heart,
  Flame,
  Globe,
  Activity,
  Lock,
  MessageCircle,
  Database,
  Volume2,
  User,
  Layout,
  MicVocal,
  Compass,
  ClipboardList,
  History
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
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { signOut } from "firebase/auth";
import { doc, query, collection, where, orderBy } from "firebase/firestore";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { SmartAvatar } from "@/components/smart-avatar";
import { useTranslation } from "@/context/LanguageContext";
import { useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null, phone?: string | null, roleId?: string) => {
  if (roleId === "High Command" || roleId === "Admin") return true;
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  return false;
};

export function DashboardSidebar() {
  const pathname = usePathname();
  const auth = useAuth();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { setOpenMobile } = useSidebar();
  const { t } = useTranslation();

  const userRef = useMemoFirebase(() => 
    user ? doc(firestore, "users", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(userRef);

  const landingSettingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);
  const logoUrl = useResolvedMedia(landingSettings?.logoImageUrl);

  const conversationsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, "conversations"),
      where("participantIds", "array-contains", user.uid)
    );
  }, [firestore, user]);
  const { data: conversations } = useCollection(conversationsQuery);

  const unreadCount = React.useMemo(() => {
    if (!user || !conversations) return 0;
    return conversations.filter(convo => {
      const myLastRead = convo.lastRead?.[user.uid]?.toMillis ? convo.lastRead[user.uid].toMillis() : 0;
      const lastUpdated = convo.updatedAt?.toMillis ? convo.updatedAt.toMillis() : 0;
      return lastUpdated > myLastRead;
    }).length;
  }, [conversations, user]);

  const isAdmin = checkIsAdmin(user?.email, null, profile?.roleId);
  const isVisitor = profile?.accountType === "VISITOR";

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    setOpenMobile(false);
    router.push("/");
  };

  const menu = [
    {
      title: "the_mandate",
      items: [
        { name: "home_feed", href: "/dashboard/feed", icon: Home },
        { name: "profile", href: user ? `/dashboard/user/${user.uid}` : "#", icon: User },
        { name: "dashboard", href: "/dashboard", icon: LayoutDashboard, hideForVisitor: true },
        { name: "our_vision", href: "/dashboard/mandate", icon: Target },
        { name: "community_guidelines", href: "/dashboard/guidelines", icon: ShieldCheck },
        { name: "operations_manual", href: "/dashboard/manual", icon: BookMarked },
        { name: "my_progress", href: "/dashboard/growth", icon: TrendingUp, hideForVisitor: true },
      ],
    },
    {
      title: "visitor_centre",
      items: [
        { name: "visitor_home", href: "/dashboard/visitor-centre", icon: MapPin },
        { name: "register_visitor", href: "/dashboard/visitor-centre/register", icon: UserPlus },
        { name: "my_care_team", href: "/dashboard/visitor-centre/care-team", icon: Heart },
        { name: "my_mentor", href: "/dashboard/visitor-centre/mentor", icon: UserCheck },
        { name: "my_journey", href: "/dashboard/visitor-centre/journey", icon: Waypoints },
        { name: "foundation_class", href: "/dashboard/visitor-centre/foundation", icon: GraduationCap },
        { name: "follow_up", href: "/dashboard/visitor-centre/follow-up", icon: Zap },
        { name: "international_visitors", href: "/dashboard/visitor-centre/international", icon: Globe },
      ]
    },
    {
      title: "prophetic_frequency",
      items: [
        { name: "briefing_room", href: "/dashboard/meetings/global-briefing", icon: MonitorPlay, hideForVisitor: true },
        { name: "acoustic_vault", href: "/dashboard/audio-vault", icon: Volume2, hideForVisitor: true },
        { name: "preaching_archive", href: "/dashboard/preachings", icon: MicVocal, hideForVisitor: true },
        { name: "healing_stream", href: "/dashboard/healing", icon: Heart, hideForVisitor: true },
        { name: "daily_devotional", href: "/dashboard/devotional", icon: Zap, hideForVisitor: true },
        { name: "spirit_life_bible", href: "/dashboard/bible", icon: Book },
        { name: "prophetic_decrees", href: "/dashboard/affirmations", icon: Sparkles, hideForVisitor: true },
        { name: "interactive_prayers", href: "/dashboard/interactive-prayers", icon: Flame, hideForVisitor: true },
        { name: "prayer_wall", href: "/dashboard/prayer-wall", icon: Shield },
      ],
    },
    {
      title: "territorial_sectors",
      items: [
        { name: "local_hubs", href: "/dashboard/hubs", icon: MapPin },
        { name: "connect_groups", href: "/dashboard/communities", icon: Network, hideForVisitor: true },
        { name: "bible_study", href: "/dashboard/bible-study", icon: BookMarked, hideForVisitor: true },
        { name: "prophetic_pods", href: "/dashboard/podcasts", icon: Headphones, hideForVisitor: true },
        { name: "kids_ministry", href: "/dashboard/kids", icon: Gamepad2, hideForVisitor: true },
      ],
    },
    {
      title: "mastery_alignment",
      items: [
        { name: "visitor_portal", href: "/dashboard/visitors", icon: UserPlus },
        { name: "academy", href: "/dashboard/academy", icon: GraduationCap, hideForVisitor: true },
        { name: "digital_store", href: "/dashboard/store", icon: ShoppingBag, hideForVisitor: true },
        { name: "global_library", href: "/dashboard/library", icon: Library },
        { name: "messages", href: "/dashboard/communications", icon: MessageSquare, badge: unreadCount > 0 ? unreadCount : undefined, hideForVisitor: true },
      ],
    },
    {
      title: "high_command",
      role: "admin",
      items: [
        { name: "grid_security", href: "/dashboard/admin/security", icon: Lock },
        { name: "visitor_management", href: "/dashboard/admin/visitors", icon: ClipboardList },
        { name: "followup_management", href: "/dashboard/admin/follow-up", icon: Zap },
        { name: "ministry_requests_admin", href: "/dashboard/admin/ministry-requests", icon: Heart },
        { name: "citizenship_registry", href: "/dashboard/admin/users", icon: UserCheck },
        { name: "support_signals", href: "/dashboard/admin/support", icon: MessageCircle },
        { name: "page_builder", href: "/dashboard/admin/pages", icon: Layout },
        { name: "academy_admin", href: "/dashboard/admin/academy", icon: Settings },
        { name: "warfare_training_admin", href: "/dashboard/admin/warfare", icon: Swords },
        { name: "mentorship_admin", href: "/dashboard/admin/mentorship", icon: Crown },
        { name: "audio_vault_admin", href: "/dashboard/admin/audio-vault", icon: Mic2 },
        { name: "preaching_admin", href: "/dashboard/admin/preachings", icon: MicVocal },
        { name: "podcast_admin", href: "/dashboard/admin/podcasts", icon: Headphones },
        { name: "devotional_admin", href: "/dashboard/admin/devotionals", icon: Zap },
        { name: "global_library_admin", href: "/dashboard/admin/vault", icon: Library },
        { name: "live_streams_admin", href: "/dashboard/admin/live", icon: Radio },
        { name: "broadcasting_admin", href: "/dashboard/admin/broadcasting", icon: Tv },
      ],
    },
  ];

  const displayName = profile?.displayName || user?.displayName || "Member";

  return (
    <Sidebar className="border-r border-white/5 bg-sidebar text-sidebar-foreground sidebar-grid-pattern">
      <SidebarHeader className="h-20 flex items-center px-6 border-b border-white/5 bg-sidebar">
        <Link href={isVisitor ? "/dashboard/visitor-centre" : "/dashboard"} className="flex items-center gap-3 hover:opacity-80 transition-all" onClick={() => setOpenMobile(false)}>
          <div className="w-10 h-10 flex items-center justify-center shrink-0">
            {logoUrl ? (
              <img src={logoUrl} className="h-full w-auto object-contain" alt="Logo" />
            ) : (
              <Users className="h-6 w-6 text-accent" />
            )}
          </div>
          <div className="flex flex-col leading-none">
            <h1 className="text-lg font-headline text-white uppercase leading-none italic font-black">
              Family Hubs
            </h1>
            <span className="text-[6px] font-bold text-accent uppercase tracking-widest mt-1">Official App</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-3 pt-6 scrollbar-hide bg-transparent">
        {menu.map((section, i) => {
          if (section.role === "admin" && !isAdmin) return null;
          
          // Filter items based on visitor status
          const filteredItems = section.items.filter(item => {
            if (isVisitor && (item as any).hideForVisitor) return false;
            return true;
          });

          if (filteredItems.length === 0) return null;

          return (
            <Collapsible key={i} defaultOpen className="group/collapsible mb-4">
              <SidebarGroup className="p-0">
                <CollapsibleTrigger asChild>
                  <SidebarGroupLabel className="flex w-full items-center justify-between text-[9px] font-black tracking-[0.3em] text-white/40 uppercase cursor-pointer hover:text-accent transition-colors px-4 mb-2">
                    {t(section.title)}
                    <ChevronDown className="h-2.5 w-2.5 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                  </SidebarGroupLabel>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarGroupContent className="pt-1">
                    <SidebarMenu>
                      {filteredItems.map((item) => {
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
                                  {item.badge && (
                                    <span className="h-4 w-4 rounded-full bg-red-600 text-white text-[8px] font-black flex items-center justify-center animate-in zoom-in">
                                      {item.badge}
                                    </span>
                                  )}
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
          <div className="relative cursor-pointer group" onClick={() => router.push(isVisitor ? '/dashboard/profile' : `/dashboard/user/${user?.uid}`)}>
            <SmartAvatar src={profile?.profilePhotoUrl} fallback={displayName[0]?.toUpperCase()} className="h-9 w-9 rounded-xl ring-1 ring-white/10 group-hover:ring-accent transition-all" />
            <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 bg-emerald-500 rounded-full border-2 border-sidebar-background" />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-xs font-black text-white uppercase italic tracking-tight leading-none truncate">
              {displayName}
            </span>
            <span className="text-[7px] font-black text-accent/60 truncate uppercase mt-1 tracking-widest">{profile?.category || (isVisitor ? "Visitor" : "Member")}</span>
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
