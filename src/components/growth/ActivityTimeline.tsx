
"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Clock, Zap, Target, BookOpen, Flame, Book } from "lucide-react";

interface Activity {
  id: string;
  type: string;
  title: string;
  date: any;
}

export function ActivityTimeline({ activities }: { activities: Activity[] }) {
  const getIcon = (type: string) => {
    switch (type) {
      case "COURSE": return <BookOpen className="h-4 w-4 text-blue-500" />;
      case "PRAYER": return <Flame className="h-4 w-4 text-red-500" />;
      case "GIVING": return <Zap className="h-4 w-4 text-amber-500" />;
      case "BIBLE": return <Book className="h-4 w-4 text-emerald-500" />;
      default: return <Target className="h-4 w-4 text-primary" />;
    }
  };

  const formatDate = (date: any) => {
    if (!date) return "Recently";
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Recently";
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-4">
      {activities.length === 0 ? (
        <div className="py-10 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
          <p className="text-[10px] font-black uppercase text-slate-400">Activity Log Clear</p>
        </div>
      ) : (
        activities.map((activity, idx) => (
          <div key={activity.id} className="relative pl-8 pb-8 last:pb-0">
            {idx !== activities.length - 1 && (
              <div className="absolute left-[15px] top-8 bottom-0 w-0.5 bg-slate-100" />
            )}
            <div className="absolute left-0 top-1 h-8 w-8 rounded-full bg-white border border-slate-100 shadow-sm flex items-center justify-center z-10">
              {getIcon(activity.type)}
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-black uppercase italic text-slate-900">{activity.title}</h5>
                <span className="text-[8px] font-bold text-slate-400 uppercase">{formatDate(activity.date)}</span>
              </div>
              <p className="text-[9px] font-medium text-slate-500 uppercase tracking-widest">Protocol Synchronized</p>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
