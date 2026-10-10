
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
 * Groups all segments per user for a sequential viewing experience.
 */
export function StoryStrip() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [viewedUserStories, setViewedUserStories] = useState<any[] | null>(null);

  // TACTICAL STABILIZATION: Lock the query time to prevent listener thrashing
  const [queryTime] = useState(() => new Date().toISOString());

  // Grid Query: Fetch active stories that haven't expired (24h)
  const storiesQuery = useMemoFirebase(() => 
    firestore ? query(
      collection(firestore, "stories"), 
      where("expiresAt", ">", queryTime),
      orderBy("expiresAt", "desc")
    ) : null,
    [firestore, queryTime]
  );
  const { data: rawStories, isLoading } = useCollection(storiesQuery);

  // Group stories by user and ensure the current user is first
  const groupedUsers = React.useMemo(() => {
    if (!rawStories) return [];
    const map = new Map<string, any[]>();
    
    rawStories.forEach(s => {
      if (!map.has(s.userId)) map.set(s.userId, []);
      map.get(s.userId)?.push(s);
    });

    const userList = Array.from(map.entries()).map(([userId, userStories]) => ({
      userId,
      stories: userStories.sort((a, b) => {
        const timeA = a.createdAt?.toMillis?.() || 0;
        const timeB = b.createdAt?.toMillis?.() || 0;
        return timeA - timeB; // Chronological segments
      }),
      userName: userStories[0].userName,
      userAvatar: userStories[0].userAvatar
    }));

    // Protocol: Prioritize current user's signal
    return userList.sort((a, b) => {
      if (a.userId === user?.uid) return -1;
      if (b.userId === user?.uid) return 1;
      return 0;
    });
  }, [rawStories, user?.uid]);

  return (
    <div className="w-full py-6">
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex gap-5 px-4 md:px-0">
          {/* PERSONAL ADD DISPATCH */}
          <div 
            className="flex flex-col items-center gap-3 cursor-pointer group"
            onClick={() => setIsAddOpen(true)}
          >
            <div className="h-16 w-16 md:h-20 md:w-20 rounded-[2.2rem] bg-slate-100 flex items-center justify-center border-2 border-dashed border-slate-300 relative group-hover:border-primary group-hover:bg-white transition-all shadow-sm">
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
          ) : groupedUsers.map((group) => (
            <div 
              key={group.userId} 
              className="flex flex-col items-center gap-3 cursor-pointer group"
              onClick={() => setViewedUserStories(group.stories)}
            >
              <div className={cn(
                "p-1 rounded-[2.2rem] border-2 shadow-xl group-hover:scale-105 transition-all",
                group.userId === user?.uid ? "border-accent" : "border-primary"
              )}>
                <SmartAvatar src={group.userAvatar} fallback={group.userName[0]} className="h-14 w-14 md:h-18 md:w-18 rounded-[1.8rem] ring-2 ring-white" />
              </div>
              <span className="text-[9px] font-black uppercase text-slate-900 tracking-widest truncate max-w-[75px]">
                {group.userId === user?.uid ? "Your Story" : group.userName.split(' ')[0]}
              </span>
            </div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" className="hidden" />
      </ScrollArea>

      <AddStoryDialog isOpen={isAddOpen} onOpenChange={setIsAddOpen} />
      
      {viewedUserStories && (
        <StoryViewer 
          stories={viewedUserStories} 
          isOpen={viewedUserStories !== null} 
          onOpenChange={(open) => !open && setViewedUserStories(null)} 
        />
      )}
    </div>
  );
}
