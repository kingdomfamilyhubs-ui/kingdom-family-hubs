"use client";

import React, { useState } from "react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { SmartAvatar } from "@/components/smart-avatar";
import { Plus, Loader2 } from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, where } from "firebase/firestore";
import { AddStoryDialog } from "./AddStoryDialog";
import { StoryViewer } from "./StoryViewer";
import { cn } from "@/lib/utils";

/**
 * Sovereign Story Detection Strip
 * Horizontal rosters for fresh spiritual intelligence.
 */
export function StoryStrip() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [viewIndex, setViewIndex] = useState<number | null>(null);

  // Grid Query: Fetch active stories that haven't expired (24h)
  const now = new Date().toISOString();
  const storiesQuery = useMemoFirebase(() => 
    query(
      collection(firestore, "stories"), 
      where("expiresAt", ">", now),
      orderBy("expiresAt", "desc")
    ),
    [firestore, now]
  );
  const { data: rawStories, isLoading } = useCollection(storiesQuery);

  // Group stories by user for the initial strip display
  const groupedStories = React.useMemo(() => {
    if (!rawStories) return [];
    const map = new Map();
    rawStories.forEach(s => {
      if (!map.has(s.userId)) map.set(s.userId, []);
      map.get(s.userId).push(s);
    });
    return Array.from(map.values()).map(userStories => userStories[0]);
  }, [rawStories]);

  return (
    <div className="w-full py-6">
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex gap-5 px-4 md:px-0">
          {/* PERSONAL ADD DISPATCH */}
          <div 
            className="flex flex-col items-center gap-3 cursor-pointer group"
            onClick={() => setIsAddOpen(true)}
          >
            <div className="h-16 w-16 md:h-20 md:w-20 rounded-[2rem] bg-slate-100 flex items-center justify-center border-2 border-dashed border-slate-300 relative group-hover:border-primary group-hover:bg-white transition-all shadow-sm">
              <Plus className="h-6 w-6 text-slate-400 group-hover:text-primary transition-colors" />
              <div className="absolute -bottom-1 -right-1 h-6 w-6 bg-primary rounded-full border-2 border-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                 <Plus className="h-3 w-3 text-white" />
              </div>
            </div>
            <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Post Story</span>
          </div>

          {/* ACTIVE GRID SIGNALS */}
          {isLoading ? (
            <div className="flex items-center gap-5">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 w-16 md:h-20 md:w-20 rounded-[2rem] bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : groupedStories.map((story, idx) => (
            <div 
              key={story.id} 
              className="flex flex-col items-center gap-3 cursor-pointer group"
              onClick={() => setViewIndex(idx)}
            >
              <div className="p-1 rounded-[2rem] border-2 border-primary shadow-xl group-hover:scale-105 transition-all">
                <SmartAvatar src={story.userAvatar} fallback={story.userName[0]} className="h-14 w-14 md:h-18 md:w-18 rounded-[1.8rem] ring-2 ring-white" />
              </div>
              <span className="text-[9px] font-black uppercase text-slate-900 tracking-widest truncate max-w-[70px]">{story.userName.split(' ')[0]}</span>
            </div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" className="hidden" />
      </ScrollArea>

      <AddStoryDialog isOpen={isAddOpen} onOpenChange={setIsAddOpen} />
      
      {viewIndex !== null && (
        <StoryViewer 
          stories={groupedStories} 
          startIndex={viewIndex} 
          isOpen={viewIndex !== null} 
          onOpenChange={(open) => !open && setViewIndex(null)} 
        />
      )}
    </div>
  );
}

function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
  return <div className={cn("px-2 py-0.5 rounded text-[10px] font-bold", className)}>{children}</div>;
}
