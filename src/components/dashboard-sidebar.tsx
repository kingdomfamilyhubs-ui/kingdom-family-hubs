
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
  TrendingUp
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
      title: "Main",
      items: [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { name: "Citizen Feed", href: "/dashboard/feed", icon: ScrollText },
        { name: "Growth Profile", href: "/dashboard/growth", icon: TrendingUp },
        { name: "Live Broadcast", href: "/dashboard/live", icon: Radio },
        { name: "Live TV", href: "https://royallifetelevision.online.church/", icon: Tv, external: true },
      ],
    },
    {
      title: "Citizen Hub",
      items: [
        { name: "Communities", href: "/dashboard/communities", icon: Network },
        { name: "Visitor Portal", href: "/dashboard/visitors", icon: UserPlus },
        { name: "Bible Institute", href: "/dashboard/academy", icon: GraduationCap },
        { name: "Signal Hub", href: "/dashboard/communications", icon: MessageCircle },
      ],
    },
    {
      title: "Leadership Hub",
      items: [
        { name: "Leadership Hub", href: "/dashboard/leadership", icon: Target },
        { name: "Mantle Alignment", href: "/dashboard/mentorship", icon: Crown },
        { name: "Accountability", href: "/dashboard/leadership/accountability", icon: ShieldCheck },
      ],
    },
    {
      title: "Operations",
      items: [
        { name: "Global Calendar", href: "/dashboard/leadership/calendar", icon: Calendar },
        { name: "Church Programs", href: "/dashboard/leadership/programs", icon: LayoutGrid },
        { name: "Stewardship", href: "/dashboard/giving", icon: Wallet },
      ],
    },
    {
      title: "High Command",
      role: "admin",
      items: [
        { name: "Citizen Registry", href: "/dashboard/admin/users", icon: ShieldCheck },
        { name: "Visitor Command", href: "/dashboard/admin/visitors", icon: UserPlus },
        { name: "Module Command", href: "/dashboard/admin/academy", icon: Settings },
        { name: "Mentorship Command", href: "/dashboard/admin/mentorship", icon: Crown },
        { name: "Format Command", href: "/dashboard/admin/leadership", icon: MonitorPlay },
      ],
    },
  ];

  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen";
  const profilePhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`;

  return (
    <Sidebar className="border-r border-white/5 bg-green-950 text-white">
      <SidebarHeader className="h-24 flex items-center px-6">
        <Link href="/dashboard" className="flex items-center gap-4 hover:opacity-80 transition-all" onClick={() => setOpenMobile(false)}>
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg">
            <Users className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-tight">
            <h1 className="text-xl font-headline font-black italic tracking-tighter text-white uppercase leading-none">
              Family Hubs
            </h1>
            <span className="text-[7px] font-bold text-primary uppercase tracking-[0.3em] mt-1">Connect. Grow. Lead. Together.</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-4 pt-6 scrollbar-hide">
        {menu.map((section, i) => {
          if (section.role === "admin" && !isAdmin) return null;

          return (
            <Collapsible key={i} defaultOpen className="group/collapsible mb-4">
              <SidebarGroup className="p-0">
                <CollapsibleTrigger asChild>
                  <SidebarGroupLabel className="flex w-full items-center justify-between text-[10px] font-black tracking-[0.3em] text-green-400 uppercase cursor-pointer hover:text-green-300 px-4 mb-2">
                    {section.title}
                    <ChevronDown className="h-3 w-3 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                  </SidebarGroupLabel>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarGroupContent className="pt-1">
                    <SidebarMenu>
                      {section.items.map((item) => (
                        <SidebarMenuItem key={item.name} className="px-2 mb-1">
                          <SidebarMenuButton
                            asChild
                            isActive={pathname === item.href}
                            className="h-11 rounded-xl px-4 hover:bg-green-800 text-white transition-all data-[active=true]:bg-primary group"
                          >
                            {item.external ? (
                              <a href={item.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3">
                                <item.icon className="h-4 w-4 opacity-50 group-hover:opacity-100" />
                                <span className="font-bold text-sm tracking-tight truncate">{item.name}</span>
                              </a>
                            ) : (
                              <Link href={item.href} className="flex items-center gap-3" onClick={() => setOpenMobile(false)}>
                                <item.icon className="h-4 w-4 opacity-50 group-hover:opacity-100" />
                                <span className="font-bold text-sm tracking-tight truncate">{item.name}</span>
                              </Link>
                            )}
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </CollapsibleContent>
              </SidebarGroup>
            </Collapsible>
          );
        })}
      </SidebarContent>

      <SidebarFooter className="border-t border-white/10 p-6">
        <div className="flex items-center gap-4">
          <Avatar className="h-10 w-10 ring-2 ring-primary/20 shadow-lg cursor-pointer" onClick={() => router.push('/dashboard/profile')}>
            <AvatarImage src={profilePhoto} className="object-cover" />
            <AvatarFallback className="bg-primary text-white font-black text-xs">{displayName[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-0 flex-1">
            <span className="text-sm font-black text-white truncate uppercase tracking-tight leading-none">{displayName}</span>
            <span className="text-[9px] font-bold text-gray-400 truncate uppercase mt-1 tracking-widest">{profile?.roleId || (isAdmin ? "High Command" : "Member")}</span>
          </div>
          <button onClick={handleLogout} className="p-2 hover:bg-white/5 rounded-xl transition-colors text-white/20 hover:text-red-500">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
