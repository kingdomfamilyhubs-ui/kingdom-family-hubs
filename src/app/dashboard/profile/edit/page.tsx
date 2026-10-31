"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, serverTimestamp } from "firebase/firestore";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  Save, 
  Loader2, 
  User, 
  Globe, 
  MapPin, 
  ShieldCheck, 
  AtSign,
  Briefcase
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { checkUsernameUnique } from "@/lib/social";

export default function EditDossierTerminal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<any>(null);

  const userRef = useMemoFirebase(() => 
    user ? doc(firestore, "users", user.uid) : null,
    [firestore, user]
  );
  const { data: profileData } = useDoc(userRef);

  useEffect(() => {
    if (profileData && !form) {
      setForm(profileData);
    }
  }, [profileData, form]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !userRef || !form.username || !firestore) return;

    setLoading(true);
    try {
      const isUnique = await checkUsernameUnique(firestore, form.username, user.uid);
      if (!isUnique) {
        toast({ variant: "destructive", title: "Username Taken", description: "This handle is already assigned in the grid." });
        setLoading(false);
        return;
      }

      updateDocumentNonBlocking(userRef, {
        ...form,
        updatedAt: serverTimestamp()
      });

      toast({ title: "Dossier Updated", description: "Identity coordinates successfully synchronized." });
      router.push(`/dashboard/user/${user.uid}`);
    } catch (err) {
      toast({ variant: "destructive", title: "Sync Failed" });
    } finally {
      setLoading(false);
    }
  };

  if (!form) return <div className="p-40 text-center opacity-20"><Loader2 className="animate-spin h-10 w-10 mx-auto" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-fade-in pb-24">
      <header className="flex items-center justify-between px-2">
        <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.back()}>
          <ChevronLeft className="h-4 w-4 mr-2" /> Cancel
        </Button>
        <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">
          Identity Management
        </Badge>
      </header>

      <Card className="rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden border border-slate-100">
        <CardHeader className="p-10 md:p-12 bg-[#0b0e14] text-white">
          <CardTitle className="text-3xl font-black uppercase italic">Edit Citizen Dossier</CardTitle>
          <p className="text-slate-500 font-bold uppercase text-[9px] tracking-widest mt-2">Section: Identity & Public Presence</p>
        </CardHeader>
        <CardContent className="p-10 md:p-12">
          <form onSubmit={handleUpdate} className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 flex items-center gap-2"><User className="h-3 w-3" /> Display Name</Label>
                <Input required className="h-12 bg-slate-50 rounded-xl" value={form.displayName} onChange={e => setForm({...form, displayName: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 flex items-center gap-2"><AtSign className="h-3 w-3" /> Username Handle</Label>
                <Input required className="h-12 bg-slate-50 rounded-xl" value={form.username} onChange={e => setForm({...form, username: e.target.value.toLowerCase().replace(/\s+/g, '')})} />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 flex items-center gap-2"><Briefcase className="h-3 w-3" /> Account Category</Label>
                <Select value={form.category} onValueChange={v => setForm({...form, category: v})}>
                  <SelectTrigger className="h-12 bg-slate-50 rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Member">Christian Member</SelectItem>
                    <SelectItem value="Pastor">Pastor</SelectItem>
                    <SelectItem value="Teacher">Teacher</SelectItem>
                    <SelectItem value="Artist">Musician / Artist</SelectItem>
                    <SelectItem value="Ministry">Church / Ministry</SelectItem>
                    <SelectItem value="Business">Kingdom Business</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 flex items-center gap-2"><MapPin className="h-3 w-3" /> Location Sector</Label>
                <Input className="h-12 bg-slate-50 rounded-xl" value={form.location} onChange={e => setForm({...form, location: e.target.value})} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 flex items-center gap-2"><Globe className="h-3 w-3" /> External Link (Website)</Label>
                <Input className="h-12 bg-slate-50 rounded-xl" value={form.website} onChange={e => setForm({...form, website: e.target.value})} placeholder="https://..." />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Mission Bio</Label>
                <Textarea className="min-h-[120px] bg-slate-50 rounded-2xl p-6 italic" value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} />
              </div>
            </div>

            <div className="pt-10 border-t border-slate-100 flex flex-col gap-6">
              <div className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                <div className="space-y-1">
                   <h5 className="font-black uppercase italic text-sm">Public Visibility</h5>
                   <p className="text-[9px] font-bold text-slate-400 uppercase">Allow all citizens to view your feed</p>
                </div>
                <Badge className="bg-emerald-500 text-white font-black text-[9px] px-3">ACTIVE</Badge>
              </div>

              <Button type="submit" disabled={loading} className="w-full h-16 bg-[#0b0e14] text-white rounded-full font-black uppercase italic text-xs shadow-2xl">
                 {loading ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <ShieldCheck className="h-5 w-5 mr-2 text-primary" />}
                 Authorize Dossier Sync
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
