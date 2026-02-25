
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription,
  CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, 
  UserPlus, 
  MessageSquare, 
  Phone, 
  Video, 
  Check, 
  X, 
  ShieldCheck, 
  Users, 
  Loader2,
  Clock,
  MoreVertical,
  Signal
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { 
  collection, 
  query, 
  where, 
  doc, 
  setDoc, 
  serverTimestamp, 
  orderBy, 
  collectionGroup 
} from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

const ADMIN_EMAIL = "kingdomfamilyhubs@gmail.com";

export default function SignalHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("chats");

  const isAdmin = user?.email === ADMIN_EMAIL;

  // Guarded query to prevent permission errors before auth is stable
  const conversationsQuery = useMemoFirebase(() => {
    if (!user || !user.uid) return null;
    
    // Admins see all conversations for global oversight, Citizens see their own
    if (isAdmin) {
      return query(collection(firestore, "conversations"), orderBy("updatedAt", "desc"));
    }
    
    return query(
      collection(firestore, "conversations"),
      where("participantIds", "array-contains", user.uid),
      orderBy("updatedAt", "desc")
    );
  }, [firestore, user, isAdmin]);

  const { data: conversations, isLoading: chatsLoading } = useCollection(conversationsQuery);

  const requestsQuery = useMemoFirebase(() => 
    user?.uid ? query(
      collection(firestore, "friend_requests"),
      where("toUserId", "==", user.uid),
      where("status", "==", "PENDING")
    ) : null,
    [firestore, user]
  );
  const { data: friendRequests } = useCollection(requestsQuery);

  const friendshipsQuery = useMemoFirebase(() => 
    user?.uid ? query(
      collection(firestore, "friendships"),
      where("userIds", "array-contains", user.uid)
    ) : null,
    [firestore, user]
  );
  const { data: friendships } = useCollection(friendshipsQuery);

  const searchUsersQuery = useMemoFirebase(() => {
    if (!user?.uid) return null;
    return query(collectionGroup(firestore, "profile"), orderBy("fullName"));
  }, [firestore, user]);
  
  const { data: allProfiles } = useCollection(searchUsersQuery);

  const filteredUsers = (allProfiles || []).filter(p => 
    p.id !== user?.uid && 
    (p.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
     p.email?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleSendRequest = async (targetUserId: string) => {
    try {
      const requestId = `${user?.uid}_${targetUserId}`;
      await setDoc(doc(firestore, "friend_requests", requestId), {
        fromUserId: user?.uid,
        toUserId: targetUserId,
        status: "PENDING",
        createdAt: serverTimestamp()
      });
      toast({ title: "Signal Dispatched", description: "Friend request sent to citizen." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  const handleAcceptRequest = async (req: any) => {
    try {
      const friendshipId = [user?.uid, req.fromUserId].sort().join("_");
      await setDoc(doc(firestore, "friendships", friendshipId), {
        userIds: [user?.uid, req.fromUserId],
        createdAt: serverTimestamp()
      });
      await setDoc(doc(firestore, "friend_requests", req.id), { status: "ACCEPTED" }, { merge: true });
      toast({ title: "Signal Synchronized", description: "Identity verified. Friend added." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  const startConversation = async (friendId: string) => {
    try {
      const convoId = [user?.uid, friendId].sort().join("_");
      const convoRef = doc(firestore, "conversations", convoId);
      await setDoc(convoRef, {
        participantIds: [user?.uid, friendId],
        updatedAt: serverTimestamp()
      }, { merge: true });
      router.push(`/dashboard/communications/chat/${convoId}`);
    } catch (e: any) {
      toast({ variant: "destructive", title: "Link Failure", description: e.message });
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
            <Signal className="h-5 w-5" />
            Encryption Active
          </div>
          <h2 className="text-5xl md:text-8xl font-black italic uppercase leading-none">Signal Hub</h2>
          <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-2xl">Encrypted citizen engagement terminal for tactical coordination.</p>
        </div>
        
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan Citizen ID..." 
            className="pl-14 h-16 rounded-full border-none ring-1 ring-slate-200 focus-visible:ring-primary shadow-sm text-lg"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10">
        <TabsList className="bg-white/50 p-1 rounded-full border border-slate-100 h-16 w-full max-w-xl mx-auto flex">
          <TabsTrigger value="chats" className="flex-1 rounded-full font-black uppercase italic tracking-widest text-xs data-[state=active]:bg-primary data-[state=active]:text-white">
            <MessageSquare className="h-4 w-4 mr-2" />
            Transmissions
          </TabsTrigger>
          <TabsTrigger value="friends" className="flex-1 rounded-full font-black uppercase italic tracking-widest text-xs data-[state=active]:bg-primary data-[state=active]:text-white">
            <Users className="h-4 w-4 mr-2" />
            Registry
          </TabsTrigger>
          <TabsTrigger value="search" className="flex-1 rounded-full font-black uppercase italic tracking-widest text-xs data-[state=active]:bg-primary data-[state=active]:text-white">
            <UserPlus className="h-4 w-4 mr-2" />
            Recruit
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chats" className="animate-fade-in">
          {chatsLoading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Scanning Signal...</p>
            </div>
          ) : (conversations || []).length === 0 ? (
            <div className="text-center py-32 bg-white rounded-[4rem] border border-slate-100 shadow-xl">
              <MessageSquare className="h-20 w-20 mx-auto text-slate-100 mb-6" />
              <h3 className="text-4xl font-black uppercase italic text-slate-200">No Signal Found</h3>
              <p className="text-slate-400 text-lg mt-2 font-medium">Initiate your first secure transmission.</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {conversations?.map((convo) => {
                const friendId = convo.participantIds?.find((id: string) => id !== user?.uid);
                const friendProfile = allProfiles?.find(p => p.id === friendId);
                
                return (
                  <Card 
                    key={convo.id} 
                    className="rounded-[2.5rem] border-none shadow-xl hover:scale-[1.01] transition-all cursor-pointer group overflow-hidden bg-white"
                    onClick={() => router.push(`/dashboard/communications/chat/${convo.id}`)}
                  >
                    <CardContent className="p-8 flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className="relative">
                          <Avatar className="h-20 w-20 ring-4 ring-slate-50">
                            <AvatarImage src={friendProfile?.photoURL || `https://picsum.photos/seed/${friendId}/200/200`} />
                            <AvatarFallback className="bg-primary text-white font-black">{friendProfile?.fullName?.[0] || '?'}</AvatarFallback>
                          </Avatar>
                          <div className="absolute bottom-1 right-1 h-5 w-5 bg-emerald-500 rounded-full border-4 border-white shadow-sm" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-2xl font-black uppercase italic leading-none group-hover:text-primary transition-colors">
                            {friendProfile?.fullName || "Encrypted Identity"}
                          </h4>
                          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                            <Clock className="h-3 w-3" />
                            Active Signal • Sector {friendProfile?.hubId || "Global"}
                          </p>
                          <p className="text-slate-500 font-medium line-clamp-1 mt-2 text-sm">{convo.lastMessage || "Signal link established..."}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 hover:bg-slate-50">
                          <MoreVertical className="h-5 w-5 text-slate-300" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="friends" className="animate-fade-in space-y-10">
          {(friendRequests || []).length > 0 && (
            <div className="space-y-6">
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary">Pending Verification ({friendRequests?.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {friendRequests?.map((req) => {
                  const sender = allProfiles?.find(p => p.id === req.fromUserId);
                  return (
                    <Card key={req.id} className="rounded-[2rem] border-none shadow-lg bg-slate-900 text-white overflow-hidden relative">
                      <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none"><ShieldCheck className="h-32 w-32" /></div>
                      <CardContent className="p-6 flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-14 w-14 ring-2 ring-primary/20">
                            <AvatarImage src={sender?.photoURL} />
                            <AvatarFallback>{sender?.fullName?.[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="font-black uppercase italic text-sm">{sender?.fullName}</span>
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{sender?.tribe} Tribe</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleAcceptRequest(req)} className="bg-emerald-500 hover:bg-emerald-600 rounded-xl">
                            <Check className="h-4 w-4 mr-2" /> Verify
                          </Button>
                          <Button variant="ghost" size="icon" className="bg-white/5 hover:bg-white/10 text-white rounded-xl h-10 w-10">
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-6">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Verified Grid</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {(friendships || []).map((fs) => {
                const friendId = fs.userIds.find((id: string) => id !== user?.uid);
                const friend = allProfiles?.find(p => p.id === friendId);
                if (!friend) return null;

                return (
                  <Card key={fs.id} className="group rounded-[3rem] border-none shadow-xl bg-white overflow-hidden hover:translate-y-[-4px] transition-all">
                    <div className="aspect-square relative overflow-hidden">
                      <img src={friend.photoURL || `https://picsum.photos/seed/${friendId}/400/400`} className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
                      <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
                        <div className="space-y-1">
                          <Badge className="bg-primary text-white border-none text-[8px] font-black tracking-widest uppercase mb-2">VERIFIED</Badge>
                          <h4 className="text-2xl font-black uppercase italic leading-none">{friend.fullName}</h4>
                        </div>
                      </div>
                    </div>
                    <CardContent className="p-8 pt-4 space-y-6">
                      <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                        <span>{friend.tribe} Tribe</span>
                        <span>{friend.city}</span>
                      </div>
                      <div className="flex gap-3">
                        <Button 
                          onClick={() => startConversation(friend.id)}
                          className="flex-1 bg-slate-900 text-white hover:bg-black rounded-2xl h-14"
                        >
                          <MessageSquare className="h-4 w-4 mr-2 text-primary" />
                          Signal
                        </Button>
                        <Button 
                          onClick={() => router.push(`/dashboard/communications/call/new?to=${friend.id}&type=video`)}
                          variant="outline" 
                          className="h-14 w-14 rounded-2xl hover:bg-slate-50 border-slate-100"
                        >
                          <Video className="h-5 w-5 text-primary" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="search" className="animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {(filteredUsers || []).map((profile) => (
              <Card key={profile.id} className="group rounded-[3.5rem] border-none shadow-2xl bg-[#0b0e14] text-white overflow-hidden hover:scale-[1.02] transition-all">
                <div className="aspect-[4/3] relative">
                  <img src={profile.photoURL || `https://picsum.photos/seed/${profile.id}/800/600`} className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-[10s]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] to-transparent" />
                  <div className="absolute top-6 right-6"><Badge className="bg-primary/20 text-primary border-primary/30 px-4 py-1.5 font-black text-[9px] uppercase rounded-full">CITIZEN</Badge></div>
                </div>
                <CardHeader className="p-10 pb-4">
                  <CardTitle className="text-3xl font-black italic uppercase leading-none group-hover:text-primary transition-colors">{profile.fullName}</CardTitle>
                  <CardDescription className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-2">{profile.tribe} Alignment</CardDescription>
                </CardHeader>
                <CardFooter className="p-10 pt-0">
                  <Button 
                    onClick={() => handleSendRequest(profile.id)}
                    className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-xl shadow-white/5 hover:bg-slate-100"
                  >
                    <UserPlus className="h-4 w-4 mr-2" />
                    Request Link
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
