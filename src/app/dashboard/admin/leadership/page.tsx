"use client";

import React, { useState, useRef } from "react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, doc, setDoc, serverTimestamp, query, orderBy, deleteDoc, where } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Trash2, 
  MonitorPlay, 
  X, 
  Video, 
  FileText, 
  Loader2, 
  Settings, 
  Globe, 
  CheckCircle2, 
  AlertCircle,
  ExternalLink,
  BookOpen,
  Upload,
  Radio,
  Tv
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useMemoFirebase } from "@/firebase/provider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { storeMedia } from "@/lib/media-vault";
import { useRouter } from "next/navigation";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

const FORMATS = [
  { id: "webinar", label: "Webinar / Teaching" },
  { id: "roundtable", label: "Leadership Roundtable" },
  { id: "prayer", label: "Prayer & Alignment" },
  { id: "strategy", label: "Strategic Planning" },
  { id: "mentorship", label: "Mentorship & Coaching" },
  { id: "departmental", label: "Departmental Meeting" }
];

export default function LeadershipAdminTerminal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  
  const [isAddingResource, setIsAddingResource] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [resourceForm, setResourceForm] = useState({
    title: "",
    url: "",
    content: "",
    type: "VIDEO" as "VIDEO" | "PDF" | "GUIDE" | "LESSON",
    formatId: "webinar"
  });

  const resourcesQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "leadership_resources"), orderBy("createdAt", "desc")) : null,
    [firestore, user]
  );
  const { data: resources } = useCollection(resourcesQuery);

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);
  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || profile?.roleId === "High Command";

  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const signalId = `lead_res_${Date.now()}`;
      await storeMedia(signalId, file);
      setResourceForm({ ...resourceForm, url: signalId });
      toast({ title: "Signal Captured", description: "Resource coordinate established in cloud grid." });
    } catch (err) {
      toast({ variant: "destructive", title: "Dispatch Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveResource = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const resId = doc(collection(firestore, "leadership_resources")).id;
      await setDoc(doc(firestore, "leadership_resources", resId), {
        ...resourceForm,
        id: resId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setIsAddingResource(false);
      setResourceForm({ title: "", url: "", content: "", type: "VIDEO", formatId: "webinar" });
      toast({ title: "Resource Dispatched", description: "Signal active in the leadership grid." });
    } catch (err) {
      toast({ variant: "destructive", title: "Sync Failed" });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteResource = async (id: string) => {
    try {
      await deleteDoc(doc(firestore, "leadership_resources", id));
      toast({ title: "Signal Terminated" });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Breach" });
    }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <MonitorPlay className="h-5 w-5" />
          Format Command
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Leadership Terminal</h2>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Manage meeting format resources</p>
          </div>
          
          <div className="flex gap-3 flex-wrap">
            <Button 
              onClick={() => router.push('/dashboard/admin/broadcasting')}
              className="h-14 px-6 rounded-2xl bg-primary text-white font-black uppercase text-[10px] shadow-2xl flex items-center gap-2"
            >
              <Tv className="h-4 w-4 text-accent" /> Broadcast Studio
            </Button>
            <Dialog open={isAddingResource} onOpenChange={setIsAddingResource}>
              <DialogTrigger asChild>
                <Button className="h-14 px-8 rounded-2xl bg-[#0b0e14] text-white font-black uppercase text-[10px] shadow-2xl">
                  <Plus className="h-4 w-4 mr-2 text-primary" /> Dispatch Payload
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic">New Resource Signal</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSaveResource} className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Format Target</Label>
                    <Select onValueChange={(v) => setResourceForm({...resourceForm, formatId: v})} defaultValue={resourceForm.formatId}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FORMATS.map(f => <SelectItem key={f.id} value={f.id}>{f.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Type</Label>
                    <Select onValueChange={(v: any) => setResourceForm({...resourceForm, type: v})} defaultValue={resourceForm.type}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="VIDEO">VIDEO (YouTube/Webinar)</SelectItem>
                        <SelectItem value="LESSON">LESSON (Curriculum Topic)</SelectItem>
                        <SelectItem value="PDF">PDF (Guide Download)</SelectItem>
                        <SelectItem value="GUIDE">GUIDE (Instructions)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Resource Title</Label>
                    <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={resourceForm.title} onChange={e => setResourceForm({...resourceForm, title: e.target.value})} />
                  </div>

                  {resourceForm.type === "LESSON" ? (
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Lesson Content</Label>
                      <Textarea required className="bg-white/5 border-white/10 min-h-[200px] rounded-xl text-white text-xs p-4" value={resourceForm.content} onChange={e => setResourceForm({...resourceForm, content: e.target.value})} />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Tactical Signal (URL or File ID)</Label>
                      <div className="flex gap-2">
                        <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white flex-1 text-xs" value={resourceForm.url} onChange={e => setResourceForm({...resourceForm, url: e.target.value})} placeholder="Signal coordinate" />
                        <Button type="button" size="icon" onClick={() => fileInputRef.current?.click()} className="bg-white/5 h-12 w-12 rounded-xl shrink-0">
                          {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                        </Button>
                        <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
                      </div>
                    </div>
                  )}

                  <Button type="submit" disabled={loading || isUploading} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Deploy to Grid"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 px-2">
        {FORMATS.map((format) => {
          const formatResources = resources?.filter(r => r.formatId === format.id) || [];
          return (
            <Card key={format.id} className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden group">
              <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">{format.label}</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{formatResources.length} Resources Active</p>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <Settings className="h-6 w-6" />
                </div>
              </div>
              <CardContent className="p-8 space-y-4">
                {formatResources.length === 0 ? (
                  <div className="text-center py-10 opacity-30 flex flex-col items-center gap-3">
                    <AlertCircle className="h-8 w-8" />
                    <p className="text-[10px] font-black uppercase">No active payload</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {formatResources.map((res) => (
                      <div key={res.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between group/item hover:border-primary/20 transition-all">
                        <div className="flex items-center gap-4 min-w-0">
                          {res.type === 'VIDEO' ? <Video className="h-4 w-4 text-blue-500" /> : res.type === 'LESSON' ? <BookOpen className="h-4 w-4 text-primary" /> : <FileText className="h-4 w-4 text-emerald-500" />}
                          <div className="min-w-0">
                            <p className="text-xs font-black uppercase italic truncate">{res.title}</p>
                            <div className="flex items-center gap-2 text-[8px] font-bold text-slate-400 uppercase mt-1">
                              <span className="truncate">{res.type === 'LESSON' ? 'Full Curriculum Content' : res.url}</span>
                            </div>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 rounded-full hover:bg-red-50" onClick={() => handleDeleteResource(res.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
