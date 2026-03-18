
"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface GrowthCardProps {
  title: string;
  value: number;
  max: number;
  icon: React.ReactNode;
  color: string;
}

export function GrowthCard({ title, value, max, icon, color }: GrowthCardProps) {
  const percentage = (value / max) * 100;

  return (
    <Card className="rounded-[2rem] border-none bg-white shadow-lg overflow-hidden group hover:scale-[1.02] transition-all">
      <CardContent className="p-6 space-y-4">
        <div className="flex justify-between items-start">
          <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-lg", color)}>
            {icon}
          </div>
          <div className="text-right">
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">Accuracy</span>
            <span className="text-lg font-black italic">{value}/{max}</span>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-xs font-black uppercase italic text-slate-900">{title}</h4>
          <Progress value={percentage} className="h-1.5 bg-slate-100" />
        </div>
      </CardContent>
    </Card>
  );
}
