
"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  CreditCard, 
  Wallet, 
  Banknote, 
  Clock, 
  Shield, 
  ArrowUpRight, 
  History, 
  HandCoins,
  ChevronRight,
  TrendingUp
} from "lucide-react";
import { useUser } from "@/firebase";

const TRANSACTION_HISTORY = [
  { id: 1, type: "Tithe", amount: 250, date: "Oct 24, 2023", status: "Verified" },
  { id: 2, type: "Monthly Offering", amount: 100, date: "Oct 12, 2023", status: "Verified" },
  { id: 3, type: "Weekly Offering", amount: 50, date: "Oct 05, 2023", status: "Verified" },
];

export default function StewardshipPage() {
  const { user } = useUser();
  const displayName = user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in">
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <Wallet className="h-5 w-5" />
          Financial Command
        </div>
        <h2 className="text-5xl md:text-8xl font-black italic uppercase leading-none">The Treasury</h2>
        <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-2xl">Manage your Kingdom covenant through tithes, offerings, and strategic resource allocation.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* FINANCIAL CITIZENSHIP CARD */}
        <div className="lg:col-span-5 space-y-8">
          <div className="relative group perspective-1000">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-emerald-500 rounded-[3rem] blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
            <Card className="relative border-none bg-[#0b0e14] text-white overflow-hidden rounded-[3rem] shadow-2xl">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <Shield className="h-48 w-48" />
              </div>
              
              <CardHeader className="p-10 pb-4 border-b border-white/5 relative z-10">
                <div className="flex justify-between items-center">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black tracking-[0.4em] text-primary uppercase">Financial ID</span>
                    <CardTitle className="text-2xl font-black uppercase italic leading-none tracking-tight text-white">Kingdom Stewardship</CardTitle>
                  </div>
                  <CreditCard className="h-8 w-8 text-primary/50" />
                </div>
              </CardHeader>

              <CardContent className="p-10 space-y-12 relative z-10">
                <div className="space-y-2">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Account Holder</span>
                  <p className="text-2xl font-black uppercase italic text-white leading-none">{displayName}</p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Covenant Status</span>
                      <Badge className="bg-emerald-500 text-white border-none font-black text-[9px] px-3 py-1 uppercase tracking-widest block">In Standing</Badge>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Citizen Rank</span>
                      <p className="text-sm font-bold text-primary uppercase">Global Steward</p>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Citizen ID</span>
                      <p className="text-xs font-mono text-slate-300 tracking-widest">KHF-{user?.uid?.substring(0, 8).toUpperCase()}</p>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                      <TrendingUp className="h-5 w-5 text-emerald-400" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-8">
            <h3 className="font-black uppercase text-xs tracking-widest text-slate-400">Resource Statistics</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-600">Total Contributions</span>
                <span className="text-lg font-black text-primary">$4,250.00</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-600">Active Pledges</span>
                <Badge variant="secondary" className="font-bold">2 Active</Badge>
              </div>
              <Button className="w-full h-14 bg-slate-950 text-white rounded-full font-black uppercase tracking-widest text-[10px] mt-4 shadow-xl">
                <ArrowUpRight className="h-4 w-4 mr-2" />
                View Full Dossier
              </Button>
            </div>
          </Card>
        </div>

        {/* GIVING OPTIONS & HISTORY */}
        <div className="lg:col-span-7 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="rounded-[3rem] border-none bg-primary text-white p-8 group hover:scale-[1.02] transition-all cursor-pointer">
              <CardHeader className="p-0 mb-6">
                <Badge className="bg-white/20 text-white border-none text-[9px] font-black mb-4">MANDATORY</Badge>
                <CardTitle className="text-3xl font-black uppercase italic leading-none">The Tithe</CardTitle>
              </CardHeader>
              <CardContent className="p-0 space-y-6">
                <p className="text-white/70 text-sm font-medium leading-relaxed italic">"Honor the Lord with your wealth, with the firstfruits of all your crops."</p>
                <Button className="w-full bg-white text-primary font-black uppercase tracking-widest text-[10px] h-14 rounded-full">
                  Fulfill Tithe
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-8 group hover:scale-[1.02] transition-all cursor-pointer">
              <CardHeader className="p-0 mb-6">
                <Badge className="bg-primary text-white border-none text-[9px] font-black mb-4">STRATEGIC</Badge>
                <CardTitle className="text-3xl font-black uppercase italic leading-none">Seed Offering</CardTitle>
              </CardHeader>
              <CardContent className="p-0 space-y-6">
                <p className="text-slate-400 text-sm font-medium leading-relaxed italic">Specific sowing for weekly, monthly, or yearly community projects.</p>
                <Button className="w-full bg-white text-black font-black uppercase tracking-widest text-[10px] h-14 rounded-full">
                  Sow Seed
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-[4rem] border-none bg-white shadow-xl overflow-hidden">
            <CardHeader className="p-12 pb-6 flex flex-row items-center justify-between">
              <div className="space-y-1">
                <h3 className="text-3xl font-black uppercase italic text-primary leading-none">Covenant History</h3>
                <p className="text-muted-foreground font-medium text-sm uppercase tracking-widest">Recent Financial Signals</p>
              </div>
              <History className="h-6 w-6 text-slate-300" />
            </CardHeader>
            <CardContent className="p-12 pt-4 space-y-6">
              {TRANSACTION_HISTORY.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between p-6 rounded-3xl bg-slate-50 border border-slate-100 group hover:border-primary/20 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="bg-white p-3 rounded-2xl shadow-sm">
                      <Banknote className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-black uppercase italic text-slate-900 leading-none">{tx.type}</p>
                      <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{tx.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-primary leading-none">${tx.amount.toFixed(2)}</p>
                    <Badge variant="ghost" className="text-[9px] text-emerald-500 font-black uppercase mt-1 p-0">
                      {tx.status}
                    </Badge>
                  </div>
                </div>
              ))}
              <Button variant="ghost" className="w-full h-14 rounded-2xl font-bold text-slate-400 hover:text-primary transition-colors group">
                Download All Records
                <ChevronRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
