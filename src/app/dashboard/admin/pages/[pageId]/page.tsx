"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  Save, 
  Plus, 
  Trash2, 
  MoveUp, 
  MoveDown, 
  Type, 
  FileText, 
  ImageIcon, 
  Link2, 
  Layout, 
  Loader2, 
  ShieldCheck, 
  Zap,
  ArrowRight,
  MonitorPlay,
  Globe,
  Camera
} from "lucide-react";
import { useUser, useFirestore, useDoc } from "@/firebase";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

type BlockType = "HERO" | "HEADLINE" | "TEXT" | "IMAGE" | "BUTTON";

interface ContentBlock {
  id: string;
  type: BlockType;
  value: string;
  subValue?: string;
  style?: string;
}

export default function PageEditorTerminal() {
  const { pageId } = useParams();
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState("DRAFT");
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);

  const pageRef = useMemoFirebase(() => 
    doc(firestore, "pages", pageId as string),
    [firestore, pageId]
  );
  const { data: pageData, isLoading: initialLoading } = useDoc(pageRef);

  useEffect(() => {
    if (pageData) {
      setTitle(pageData.title || "");
      setSlug(pageData.slug || "");
      setStatus(pageData.status || "DRAFT");
      setBlocks(pageData.blocks || []);
    }
  }, [pageData]);

  const handleSave = async () => {
    if (!title.trim() || !slug.trim()) {
      toast({ variant: "destructive", title: "Signals Incomplete", description: "Title and Slug are mandatory coordinates." });
      return;
    }

    setLoading(true);
    try {
      await setDoc(pageRef, {
        id: pageId,
        title,
        slug: slug.toLowerCase().replace(/\s+/g, '-'),
        status,
        blocks,
        updatedAt: serverTimestamp(),
        updatedBy: user?.uid,
        createdAt: pageData?.createdAt || serverTimestamp()
      }, { merge: true });

      toast({ title: "Grid Synchronized", description: "Page coordinates established." });
    } catch (err) {
      toast({ variant: "destructive", title: "Dispatch Failed" });
    } finally {
      setLoading(false);
    }
  };

  const addBlock = (type: BlockType) => {
    const newBlock: ContentBlock = {
      id: `block_${Date.now()}`,
      type,
      value: "",
      subValue: type === "BUTTON" ? "https://" : "",
      style: type === "HEADLINE" ? "h2" : "default"
    };
    setBlocks([...blocks, newBlock]);
  };

  const updateBlock = (id: string, updates: Partial<ContentBlock>) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const removeBlock = (id: string) => {
    setBlocks(blocks.filter(b => b.id !== id));
  };

  const moveBlock = (index: number, direction: "UP" | "DOWN") => {
    const newBlocks = [...blocks];
    const newIndex = direction === "UP" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= blocks.length) return;
    [newBlocks[index], newBlocks[newIndex]] = [newBlocks[newIndex], newBlocks[index]];
    setBlocks(newBlocks);
  };

  const handleImageUpload = async (blockId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(blockId);
    try {
      const signalId = `page_block_${blockId}_${Date.now()}`;
      await storeMedia(signalId, file);
      updateBlock(blockId, { value: signalId });
      toast({ title: "Visual Signal Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Capture Failed" });
    } finally {
      setIsUploading(null);
    }
  };

  if (initialLoading) return <div className="p-40 text-center opacity-20"><Loader2 className="animate-spin h-10 w-10 mx-auto text-primary" /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-6 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.push('/dashboard/admin/pages')}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back to Registry
          </Button>
          <div className="flex items-center gap-4">
            <Badge className={cn(
              "font-black text-[9px] uppercase px-4 py-1.5 rounded-full",
              status === 'PUBLISHED' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'
            )}>
              {status}
            </Badge>
            <Button onClick={handleSave} disabled={loading} className="h-11 px-8 rounded-xl bg-[#0b0e14] text-white font-black uppercase text-[10px] shadow-xl">
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2 text-primary" />} 
              Sync Coordinates
            </Button>
          </div>
        </div>
        <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Page Architect</h2>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-2">
        <div className="lg:col-span-4 space-y-6">
          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50 sticky top-24">
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-xl font-black uppercase italic text-primary flex items-center gap-3">
                  <ShieldCheck className="h-6 w-6" /> Primary Intel
                </h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Page Title</Label>
                    <Input value={title} onChange={e => setTitle(e.target.value)} className="h-12 bg-slate-50 rounded-xl" placeholder="e.g. Outreach 2026" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">URL Slug (/p/slug)</Label>
                    <Input value={slug} onChange={e => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))} className="h-12 bg-slate-50 rounded-xl" placeholder="outreach-2026" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Publication Status</Label>
                    <Select value={status} onValueChange={setStatus}>
                      <SelectTrigger className="h-12 bg-slate-50 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DRAFT">DRAFT SIGNAL</SelectItem>
                        <SelectItem value="PUBLISHED">PUBLISHED LIVE</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-slate-100">
                <h3 className="text-sm font-black uppercase text-slate-400 tracking-widest mb-6">Build Components</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: "HERO", label: "Hero", icon: Zap },
                    { id: "HEADLINE", label: "Headline", icon: Type },
                    { id: "TEXT", label: "Briefing", icon: FileText },
                    { id: "IMAGE", label: "Photo", icon: ImageIcon },
                    { id: "BUTTON", label: "Action", icon: ArrowRight }
                  ].map((btn) => (
                    <Button 
                      key={btn.id}
                      variant="outline" 
                      onClick={() => addBlock(btn.id as BlockType)}
                      className="h-14 rounded-xl border-2 font-black uppercase text-[8px] flex flex-col items-center justify-center gap-1.5"
                    >
                      <btn.icon className="h-4 w-4 text-primary" />
                      {btn.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-8">
          <div className="space-y-6">
            {blocks.length === 0 ? (
              <div className="text-center py-40 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                <Layout className="h-16 w-16 mx-auto text-slate-100 mb-4" />
                <h3 className="text-xl font-black uppercase italic text-slate-200">Grid Empty</h3>
                <p className="text-[10px] font-black uppercase text-slate-400 mt-2">Add components from the builder palette.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {blocks.map((block, idx) => (
                  <Card key={block.id} className="rounded-[2rem] border-none bg-white shadow-md overflow-hidden border border-slate-50 group animate-in slide-in-from-left duration-500">
                    <CardHeader className="p-4 bg-slate-50 border-b border-slate-100 flex flex-row items-center justify-between">
                       <div className="flex items-center gap-3">
                          <Badge className="bg-[#0b0e14] text-white font-black text-[7px] uppercase px-3 py-1">BLOCK 0{idx + 1}</Badge>
                          <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">{block.type} UNIT</span>
                       </div>
                       <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => moveBlock(idx, "UP")} disabled={idx === 0}><MoveUp className="h-3.5 w-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => moveBlock(idx, "DOWN")} disabled={idx === blocks.length - 1}><MoveDown className="h-3.5 w-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-red-500 hover:bg-red-50" onClick={() => removeBlock(block.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                       </div>
                    </CardHeader>
                    <CardContent className="p-8">
                       {block.type === 'HERO' && (
                         <div className="space-y-4">
                            <Input placeholder="Hero Main Headline" className="h-12 font-black uppercase italic text-xl border-none bg-slate-50 rounded-xl" value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} />
                            <Textarea placeholder="Hero Sub-Briefing" className="bg-slate-50 border-none rounded-xl italic p-4 text-xs" value={block.subValue} onChange={e => updateBlock(block.id, { subValue: e.target.value })} />
                         </div>
                       )}

                       {block.type === 'HEADLINE' && (
                         <div className="flex gap-4">
                           <Input placeholder="Section Headline" className="h-12 font-black uppercase italic text-lg flex-1 border-none bg-slate-50 rounded-xl" value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} />
                           <Select value={block.style} onValueChange={v => updateBlock(block.id, { style: v })}>
                              <SelectTrigger className="w-24 h-12 bg-slate-50 border-none rounded-xl"><SelectValue /></SelectTrigger>
                              <SelectContent><SelectItem value="h1">H1</SelectItem><SelectItem value="h2">H2</SelectItem><SelectItem value="h3">H3</SelectItem></SelectContent>
                           </Select>
                         </div>
                       )}

                       {block.type === 'TEXT' && (
                         <Textarea placeholder="Type tactical briefing details..." className="min-h-[150px] bg-slate-50 border-none rounded-2xl p-6 text-sm leading-relaxed" value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} />
                       )}

                       {block.type === 'IMAGE' && (
                         <div className="space-y-4">
                           <div 
                            className="aspect-video bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-3 cursor-pointer overflow-hidden group/img relative"
                            onClick={() => !isUploading && fileInputRef.current?.click()}
                           >
                             <ImagePreview mediaId={block.value} />
                             {isUploading === block.id && (
                               <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                 <Loader2 className="h-8 w-8 animate-spin text-primary" />
                               </div>
                             )}
                             <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 flex items-center justify-center transition-opacity">
                                <Camera className="h-10 w-10 text-white" />
                             </div>
                           </div>
                           <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={e => handleImageUpload(block.id, e)} />
                           <Input placeholder="Image Caption (Optional)" className="h-10 text-[10px] font-bold uppercase border-none bg-slate-50 rounded-xl" value={block.subValue} onChange={e => updateBlock(block.id, { subValue: e.target.value })} />
                         </div>
                       )}

                       {block.type === 'BUTTON' && (
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                               <Label className="text-[8px] font-black uppercase text-slate-400">Label</Label>
                               <Input placeholder="Button Text" className="h-11 bg-slate-50 border-none rounded-xl font-black uppercase text-[10px]" value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                               <Label className="text-[8px] font-black uppercase text-slate-400">Target Coordinate (URL)</Label>
                               <Input placeholder="https://..." className="h-11 bg-slate-50 border-none rounded-xl text-xs" value={block.subValue} onChange={e => updateBlock(block.id, { subValue: e.target.value })} />
                            </div>
                         </div>
                       )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ImagePreview({ mediaId }: { mediaId?: string }) {
  const url = useResolvedMedia(mediaId);
  if (!mediaId) return (
    <>
      <ImageIcon className="h-12 w-12 text-slate-200" />
      <span className="text-[9px] font-black uppercase text-slate-400">Dispatch Photo Unit</span>
    </>
  );
  return <img src={url} className="w-full h-full object-cover" alt="Block Preview" />;
}