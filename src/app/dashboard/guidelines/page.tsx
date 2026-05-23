"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
  ShieldAlert, 
  ChevronLeft, 
  ShieldCheck, 
  Scale, 
  Ban, 
  MessageSquare, 
  PhoneOff, 
  Heart,
  Users,
  Lock,
  Flame,
  Star,
  Sparkles,
  Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const GUIDELINES = [
  {
    id: 1,
    title: "Financial Integrity",
    text: "No Requests for Money or Networking - Do not message anyone asking for money or attempting to mingle for personal connections.",
    icon: Ban,
    color: "text-red-500",
    bgColor: "bg-red-50"
  },
  {
    id: 2,
    title: "Prayer Protocol",
    text: "Prayer Requests Only - No praying for one another directly. Submit prayer requests through the designated system. Anyone bypassing this should be reported.",
    icon: Flame,
    color: "text-primary",
    bgColor: "bg-primary/5"
  },
  {
    id: 3,
    title: "Prophetic Order",
    text: "No Interpretations of Dreams - Do not provide personal interpretations of another member's dreams.",
    icon: Star,
    color: "text-amber-500",
    bgColor: "bg-amber-50"
  },
  {
    id: 4,
    title: "Communication Security",
    text: "No Exchange of Contact Information - Sharing phone numbers, business cards, or social media platforms among Saints is not allowed.",
    icon: PhoneOff,
    color: "text-slate-900",
    bgColor: "bg-slate-100"
  },
  {
    id: 5,
    title: "Sacred Language",
    text: "Respectful Language - Vulgar, offensive, or inappropriate language is strictly prohibited.",
    icon: ShieldCheck,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50"
  },
  {
    id: 6,
    title: "Anti-Harassment",
    text: "No Bullying or Harassment - Think carefully before replying to a post. Treat every member with dignity and respect.",
    icon: Users,
    color: "text-blue-500",
    bgColor: "bg-blue-50"
  },
  {
    id: 7,
    title: "Holiness",
    text: "Holiness and Righteousness - These are the values of our community; please live by them in all you do.",
    icon: Sparkles,
    color: "text-primary",
    bgColor: "bg-primary/5"
  },
  {
    id: 8,
    title: "Mutual Respect",
    text: "Mutual Respect - Honor and respect one another in all interactions within the Tribe.",
    icon: Heart,
    color: "text-red-500",
    bgColor: "bg-red-50"
  },
  {
    id: 9,
    title: "Confidentiality",
    text: "Confidentiality - Keep shared testimonies, prayer requests, and personal experiences private within the community.",
    icon: Lock,
    color: "text-slate-900",
    bgColor: "bg-slate-100"
  },
  {
    id: 10,
    title: "Active Participation",
    text: "Active Participation - Engage positively, contribute to discussions, and support the growth of our Tribe.",
    icon: Activity,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50"
  }
];

/**
 * Community Guidelines Terminal
 * The authoritative code of conduct for the Tribe of Enoch.
 */
export default function CommunityGuidelines() {
  const router = useRouter();

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-6 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 border border-slate-100" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">
            Institutional Order
          </Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Scale className="h-4 w-4" />
            Code of Conduct
          </div>
          <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Community Guidelines</h2>
          <p className="text-muted-foreground text-sm md:text-lg font-medium leading-relaxed italic max-w-2xl">
            "Establishing divine order within the Tribe of Enoch. Honor these standards to maintain our sacred environment."
          </p>
        </div>
      </header>

      <section className="px-2">
        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 md:p-16 relative overflow-hidden shadow-2xl group border-l-8 border-accent">
           <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
             <ShieldCheck className="h-64 w-64 text-primary" />
           </div>
           <div className="relative z-10 space-y-8">
              <div className="space-y-4">
                 <Badge className="bg-primary text-accent border-none px-5 py-2 font-black text-[10px] uppercase tracking-widest rounded-full">Holy Ground</Badge>
                 <h3 className="text-2xl md:text-4xl font-black uppercase italic leading-none">Divine Protocol</h3>
              </div>
              <p className="text-slate-400 text-sm md:text-lg font-medium italic leading-relaxed border-l-4 border-accent/20 pl-8 max-w-3xl">
                "This is holy ground. As the Word says, 'Let there be order in the house of the Lord.' Every member of this Tribe is expected to honor these guidelines to maintain a sacred and respectful space."
              </p>
           </div>
        </Card>
      </section>

      <section className="px-2 space-y-4">
        {GUIDELINES.map((item) => (
          <Card key={item.id} className="rounded-[2rem] border-none shadow-sm hover:shadow-md transition-all border border-slate-50 bg-white">
            <CardContent className="p-8 flex items-start gap-6">
              <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg transition-transform hover:scale-110", item.bgColor, item.color)}>
                <item.icon className="h-6 w-6" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-black uppercase italic text-slate-900 leading-none">{item.id}. {item.title}</h4>
                <p className="text-sm md:text-base text-slate-500 font-medium italic leading-relaxed">
                  {item.text}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="px-2">
        <Card className="rounded-[2.5rem] border-none bg-slate-900 text-white p-10 text-center relative overflow-hidden shadow-xl border border-white/5">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
             <ShieldAlert className="h-48 w-48" />
           </div>
           <div className="relative z-10 space-y-4">
             <p className="text-lg font-medium italic text-slate-300 leading-relaxed max-w-2xl mx-auto">
               "Remember: This is a sacred space of revelation, growth, and spiritual alignment. Upholding these values ensures a safe and holy environment for all Saints."
             </p>
             <div className="pt-6 border-t border-white/10">
               <span className="text-[10px] font-black uppercase text-accent tracking-[0.4em]">Protocol Verified • GIFGC High Command</span>
             </div>
           </div>
        </Card>
      </section>

      <footer className="text-center pt-10">
        <div className="inline-flex flex-col items-center gap-4 px-10 py-6 bg-slate-100 rounded-[2.5rem] border border-slate-200">
          <div className="flex items-center gap-4">
            <Users className="h-5 w-5 text-primary shrink-0" />
            <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Tribe of Enoch • GIFGC</span>
          </div>
          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Growing In Faith Global Church • 2026</p>
        </div>
      </footer>
    </div>
  );
}
