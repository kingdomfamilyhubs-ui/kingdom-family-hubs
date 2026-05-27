"use client";

import React, { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Bell, Info, ShieldAlert, Trash2, Clock, CheckCircle2, Megaphone, MessageSquare, AtSign, Loader2, Shield, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, limit, doc, updateDoc, deleteDoc, writeBatch } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";

export function NotificationsPopover() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [selectedNotification, setSelectedNotification] = useState<any>(null);

  const notificationsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, "users", user.uid, "notifications"),
      orderBy("createdAt", "desc"),
      limit(15)
    );
  }, [user, firestore]);

  const { data: notifications, isLoading } = useCollection(notificationsQuery);

  const unreadCount = notifications?.filter((n) => !n.read).length || 0;

  const markAsRead = async (id: string) => {
    if (!user) return;
    const notificationRef = doc(firestore, "users", user.uid, "notifications", id);
    await updateDoc(notificationRef, { read: true });
  };

  const handleNotificationClick = (notification: any) => {
    setSelectedNotification(notification);
    if (!notification.read) {
      markAsRead(notification.id);
    }
  };

  const deleteNotification = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    const notificationRef = doc(firestore, "users", user.uid, "notifications", id);
    await deleteDoc(notificationRef);
    if (selectedNotification?.id === id) {
      setSelectedNotification(null);
    }
  };

  /**
   * CLEAR ALL SIGNALS PROTOCOL
   * Terminates all notification coordinates for the user grid.
   */
  const clearAllNotifications = async () => {
    if (!user || !notifications || notifications.length === 0) return;

    try {
      const batch = writeBatch(firestore);
      notifications.forEach((n) => {
        const ref = doc(firestore, "users", user.uid, "notifications", n.id);
        batch.delete(ref);
      });
      await batch.commit();
      toast({ 
        title: "Feed Cleared", 
        description: "All signals have been removed from your local terminal." 
      });
    } catch (error) {
      toast({ 
        variant: "destructive", 
        title: "Error", 
        description: "Unable to clear signals at this time." 
      });
    }
  };

  const getIcon = (type: string, size: "sm" | "lg" = "sm") => {
    const className = size === "sm" ? "h-4 w-4" : "h-12 w-12";
    switch (type) {
      case "ANNOUNCEMENT": return <Megaphone className={`${className} text-amber-500`} />;
      case "MESSAGE": return <MessageSquare className={`${className} text-blue-500`} />;
      case "MENTION": return <AtSign className={`${className} text-purple-500`} />;
      case "ALERT": return <ShieldAlert className={`${className} text-red-500`} />;
      case "SUCCESS": return <CheckCircle2 className={`${className} text-emerald-500`} />;
      default: return <Info className={`${className} text-primary`} />;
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
    <>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl text-slate-400 hover:text-primary hover:bg-primary/5 transition-all relative">
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-2.5 right-2.5 h-4 w-4 bg-red-600 text-white text-[8px] font-black flex items-center justify-center rounded-full border-2 border-white animate-in zoom-in">
                {unreadCount}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-0 rounded-[2.5rem] border-slate-100 shadow-2xl bg-white overflow-hidden" align="end" sideOffset={12}>
          <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-900">Intelligence</h3>
            {unreadCount > 0 && (
              <Badge className="bg-primary text-white border-none text-[8px] font-black px-2 py-0.5 rounded-full">
                {unreadCount} NEW
              </Badge>
            )}
          </div>
          <ScrollArea className="h-[400px]">
            {isLoading ? (
              <div className="p-10 text-center flex flex-col items-center gap-3">
                <Loader2 className="h-6 w-6 animate-spin text-primary opacity-20" />
                <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Scanning...</p>
              </div>
            ) : !notifications || notifications.length === 0 ? (
              <div className="p-12 text-center space-y-4">
                <div className="h-14 w-14 rounded-full bg-slate-50 flex items-center justify-center mx-auto border border-dashed border-slate-200">
                  <Bell className="h-6 w-6 text-slate-200" />
                </div>
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">No Signals</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {notifications.map((n) => (
                  <div 
                    key={n.id} 
                    className={`p-5 hover:bg-slate-50 transition-colors cursor-pointer group relative ${!n.read ? 'bg-primary/[0.03]' : ''}`}
                    onClick={() => handleNotificationClick(n)}
                  >
                    <div className="flex gap-4 pr-8">
                      <div className="mt-1 shrink-0 bg-white p-2 rounded-xl shadow-sm border border-slate-100">
                        {getIcon(n.type)}
                      </div>
                      <div className="space-y-1 min-w-0">
                        <p className={`text-[11px] font-black uppercase tracking-tight leading-none truncate ${!n.read ? 'text-slate-900' : 'text-slate-500'}`}>
                          {n.title}
                        </p>
                        <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2 italic">
                          "{n.message}"
                        </p>
                        <div className="flex items-center gap-2 pt-1.5">
                          <Badge variant="ghost" className="p-0 h-auto text-[7px] font-black uppercase text-primary/60">
                            {n.type === 'ANNOUNCEMENT' ? 'Update' : n.type}
                          </Badge>
                          <span className="text-[8px] font-bold text-slate-300 uppercase tracking-tighter">
                            {formatNotifyTime(n.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 transition-all"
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
            <Button 
              variant="ghost" 
              onClick={clearAllNotifications}
              disabled={!notifications || notifications.length === 0}
              className="w-full text-[9px] font-black uppercase tracking-[0.2em] h-11 hover:bg-white hover:text-primary rounded-xl transition-all disabled:opacity-30"
            >
              Clear All Signals
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      <Dialog open={!!selectedNotification} onOpenChange={(open) => !open && setSelectedNotification(null)}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            {selectedNotification && getIcon(selectedNotification.type, "lg")}
          </div>
          
          <DialogHeader className="flex flex-col items-center text-center space-y-6 relative z-10">
            <div className="h-24 w-24 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl">
              {selectedNotification && getIcon(selectedNotification.type, "lg")}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-3">
                <Badge className="bg-primary/20 text-primary border-none text-[8px] font-black uppercase tracking-widest px-3 py-1">
                  {selectedNotification?.type === 'ANNOUNCEMENT' ? 'Update' : (selectedNotification?.type || 'NOTIFICATION')}
                </Badge>
                <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-500 uppercase">
                  <Clock className="h-3 w-3" />
                  {formatNotifyTime(selectedNotification?.createdAt)}
                </div>
              </div>
              <DialogTitle className="text-2xl font-black uppercase italic leading-tight break-words">
                {selectedNotification?.title}
              </DialogTitle>
            </div>
          </DialogHeader>
          
          <div className="mt-8 p-8 rounded-[2rem] bg-white/5 border border-white/10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Shield className="h-32 w-32" />
            </div>
            <p className="text-slate-300 text-sm md:text-base leading-relaxed font-medium italic relative z-10 text-center">
              "{selectedNotification?.message}"
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-3 relative z-10">
            <Button 
              className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl hover:bg-slate-100 transition-all"
              onClick={() => setSelectedNotification(null)}
            >
              Close
            </Button>
            <Button 
              variant="ghost"
              className="w-full text-red-500 font-black uppercase text-[10px] h-10 hover:bg-red-500/5 rounded-full"
              onClick={(e) => selectedNotification && deleteNotification(selectedNotification.id, e as any)}
            >
              Delete Signal
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}