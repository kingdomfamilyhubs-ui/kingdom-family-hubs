"use client";

import React from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Bell, Check, Info, ShieldAlert, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, limit, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";

/**
 * Tactical component for managing intelligence signals (notifications).
 * Supports viewing, marking as read, and terminal deletion.
 */
export function NotificationsPopover() {
  const { user } = useUser();
  const firestore = useFirestore();

  const notificationsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, "users", user.uid, "notifications"),
      orderBy("createdAt", "desc"),
      limit(10)
    );
  }, [user, firestore]);

  const { data: notifications, isLoading } = useCollection(notificationsQuery);

  const unreadCount = notifications?.filter((n) => !n.read).length || 0;

  const markAsRead = async (id: string) => {
    if (!user) return;
    const notificationRef = doc(firestore, "users", user.uid, "notifications", id);
    await updateDoc(notificationRef, { read: true });
  };

  const deleteNotification = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering markAsRead
    if (!user) return;
    const notificationRef = doc(firestore, "users", user.uid, "notifications", id);
    await deleteDoc(notificationRef);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "ALERT": return <ShieldAlert className="h-4 w-4 text-red-500" />;
      case "SUCCESS": return <Check className="h-4 w-4 text-emerald-500" />;
      default: return <Info className="h-4 w-4 text-primary" />;
    }
  };

  const formatNotifyTime = (date: any) => {
    if (!date) return "Just now";
    try {
      const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
      if (isNaN(d.getTime())) return "Recently";
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return "Recently";
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl text-slate-400 hover:text-primary hover:bg-primary/5 transition-all relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-2.5 right-2.5 h-4 w-4 bg-red-600 text-white text-[8px] font-black flex items-center justify-center rounded-full border-2 border-white">
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 rounded-3xl border-slate-100 shadow-2xl bg-white overflow-hidden" align="end">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Intelligence Feed</h3>
          {unreadCount > 0 && (
            <Badge className="bg-primary/10 text-primary border-none text-[9px] font-black px-2 py-0.5">
              {unreadCount} New Signals
            </Badge>
          )}
        </div>
        <ScrollArea className="h-[350px]">
          {isLoading ? (
            <div className="p-10 text-center text-[10px] font-black uppercase text-slate-400 tracking-widest">Scanning Signal...</div>
          ) : !notifications || notifications.length === 0 ? (
            <div className="p-10 text-center space-y-4">
              <div className="h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto">
                <Bell className="h-6 w-6 text-slate-200" />
              </div>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">No Active Signals</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {notifications.map((n) => (
                <div 
                  key={n.id} 
                  className={`p-4 hover:bg-slate-50 transition-colors cursor-pointer group relative ${!n.read ? 'bg-primary/[0.02]' : ''}`}
                  onClick={() => !n.read && markAsRead(n.id)}
                >
                  <div className="flex gap-4 pr-8">
                    <div className="mt-1 shrink-0">
                      {getIcon(n.type)}
                    </div>
                    <div className="space-y-1 min-w-0">
                      <p className={`text-xs font-bold leading-none truncate ${!n.read ? 'text-slate-900' : 'text-slate-500'}`}>
                        {n.title}
                      </p>
                      <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                        {n.message}
                      </p>
                      <p className="text-[9px] font-black text-slate-300 uppercase tracking-tight pt-1">
                        {formatNotifyTime(n.createdAt)}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 transition-all"
                    onClick={(e) => deleteNotification(n.id, e)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        <div className="p-4 bg-slate-50 border-t border-slate-100">
          <Button variant="ghost" className="w-full text-[10px] font-black uppercase tracking-widest h-10 hover:bg-white hover:text-primary rounded-xl">
            View All Communications
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
