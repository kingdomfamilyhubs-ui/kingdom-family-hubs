"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
  HelpCircle, 
  ChevronLeft, 
  ShieldCheck, 
  Zap, 
  Globe, 
  Users, 
  BookOpen, 
  Flame, 
  Lock,
  Search,
  MessageSquare,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";

const FAQ_DATA = [
  {
    category: "The Mandate",
    items: [
      {
        q: "What is the primary mission of Growing In Faith Global Church?",
        a: "Our authoritative mandate is 'Transforming non-extinct into existence.' We are called to help believers discover their identity in Christ Jesus and deploy them into their God-given purpose and assignment on earth."
      },
      {
        q: "What are the core leadership roles in the network?",
        a: "The grid is overseen by Admin (High Command), supported by Coordinators (Regional leads), Secretaries (Administration), and Treasurers (Finance Stewards)."
      }
    ]
  },
  {
    category: "Hub Synchronization",
    items: [
      {
        q: "How do I join a local Family Hub?",
        a: "Navigate to the 'Local Hubs' terminal. You can use the Map View to find coordinates nearest to your physical sector. Once selected, engage the 'Join Sector' button to synchronize your membership."
      },
      {
        q: "Can I establish a new Hub in my neighborhood?",
        a: "Yes. Citizens who have completed the initial Academy protocols may propose a new Hub coordinate to High Command via the Support Signal terminal."
      }
    ]
  },
  {
    category: "Academy & Training",
    items: [
      {
        q: "What is the Bible Institute?",
        a: "The Bible Institute is our primary equipment center. It offers structured institutional protocols (courses) designed to stabilize your doctrinal foundation and prepare you for territorial deployment."
      },
      {
        q: "What is the difference between Academy and Warfare Training?",
        a: "The Academy focuses on fundamental doctrine and spiritual maturity, while Warfare Training is an advanced terminal for specialized intercessory combat and territorial dominance."
      }
    ]
  },
  {
    category: "Financial Stewardship",
    items: [
      {
        q: "How do I fulfill my monthly stewardship?",
        a: "Access the 'Giving' terminal. You can securely dispatch your Tithe, Seed, or Monthly Membership through our synchronized Kwacha gateway using Mobile Money or Card."
      },
      {
        q: "What is the 'Wall of Honor'?",
        a: "The Wall of Honor is a digital hall of fame that recognizes citizens who have established significant institutional partnerships, helping to maintain the global church signal."
      }
    ]
  },
  {
    category: "System Protocols",
    items: [
      {
        q: "How do I access Royal Life TV?",
        a: "The 'Royal Life TV' terminal provides a 24/7 continuous satellite feed of prophetic briefings and impartation. It will play in a persistent mini-player if you navigate to other sectors."
      },
      {
        q: "How do I synchronize with a mentor?",
        a: "Navigate to the 'Mentorship' hub. From there, you can review the Five Fold offices and dispatch an alignment application to the relevant leader."
      }
    ]
  }
];

export default function FaqTerminal() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = React.useState("");

  const filteredFaq = FAQ_DATA.map(cat => ({
    ...cat,
    items: cat.items.filter(item => 
      item.q.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.a.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(cat => cat.items.length > 0);

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-24">
      <header className="space-y-6 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">
            Intelligence Base
          </Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <HelpCircle className="h-4 w-4" />
            Common Inquiries
          </div>
          <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">FAQ Protocol</h2>
          <p className="text-muted-foreground text-sm font-medium leading-relaxed italic max-w-2xl">
            "Authorized intelligence to resolve standard operational interference and align your understanding with the global mandate."
          </p>
        </div>

        <div className="relative group pt-4">
          <Search className="absolute left-5 top-[60%] -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan for specific coordinates (e.g. Tithe, Hub, Academy)..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm focus-visible:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <section className="space-y-12 px-2">
        {filteredFaq.length === 0 ? (
          <div className="text-center py-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100">
            <Search className="h-12 w-12 mx-auto text-slate-200 mb-4" />
            <p className="text-[10px] font-black uppercase text-slate-400">No matching intelligence found</p>
          </div>
        ) : (
          filteredFaq.map((category, catIdx) => (
            <div key={catIdx} className="space-y-6">
              <div className="flex items-center gap-3 px-4">
                <div className="h-1 w-8 bg-primary rounded-full" />
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{category.category}</h3>
              </div>
              
              <div className="space-y-3">
                {category.items.map((item, itemIdx) => (
                  <Card key={itemIdx} className="rounded-[2rem] border-none shadow-sm hover:shadow-md transition-all overflow-hidden border border-slate-50 bg-white">
                    <Accordion type="single" collapsible className="w-full">
                      <AccordionItem value={`item-${catIdx}-${itemIdx}`} className="border-none">
                        <AccordionTrigger className="px-8 py-6 hover:no-underline text-left group">
                          <div className="flex items-center gap-4">
                            <div className="h-8 w-8 rounded-xl bg-slate-50 flex items-center justify-center text-primary group-data-[state=open]:bg-primary group-data-[state=open]:text-white transition-colors shrink-0">
                              <HelpCircle className="h-4 w-4" />
                            </div>
                            <span className="text-sm md:text-base font-black uppercase italic leading-tight text-slate-900 group-hover:text-primary transition-colors">
                              {item.q}
                            </span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-8 pb-8 pt-0">
                          <div className="pl-12">
                            <p className="text-sm md:text-base text-slate-500 font-medium italic leading-relaxed border-l-2 border-primary/10 pl-6">
                              "{item.a}"
                            </p>
                            <div className="flex items-center gap-3 mt-6 pt-6 border-t border-slate-50">
                               <ShieldCheck className="h-4 w-4 text-emerald-500" />
                               <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Authorized Signal Response Verified</span>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </Card>
                ))}
              </div>
            </div>
          ))
        )}
      </section>

      <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-12 overflow-hidden relative mx-2 shadow-2xl group">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <Sparkles className="h-96 w-96 text-primary" />
        </div>
        <div className="max-w-2xl space-y-8 relative z-10 text-center md:text-left">
          <div className="space-y-4">
            <Badge className="bg-primary text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full">Support Sync</Badge>
            <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Still Need <br /> Assistance?</h3>
            <p className="text-slate-400 text-sm md:text-lg font-medium italic leading-relaxed">
              "If your specific inquiry is not listed in the standard protocol, dispatch a direct support signal to our technical team."
            </p>
          </div>
          <Button 
            onClick={() => router.push('/support')}
            className="h-16 px-12 bg-white text-black hover:bg-primary hover:text-white rounded-2xl font-black uppercase text-xs shadow-2xl transition-all"
          >
            Dispatch Support Signal <MessageSquare className="ml-3 h-5 w-5" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
