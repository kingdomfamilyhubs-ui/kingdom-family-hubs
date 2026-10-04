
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
  Camera,
  List,
  Quote,
  Code,
  ChevronDown,
  Table as TableIcon,
  BookOpen,
  Minus,
  Music,
  Files,
  Columns as ColumnsIcon,
  Rows,
  Layers,
  Square,
  Play,
  FileBox,
  LayoutTemplate,
  Search,
  Calendar as CalendarIcon,
  Tag,
  Share2,
  Maximize2,
  Terminal,
  MessageSquare,
  Archive,
  Hash,
  Rss,
  Compass,
  UserCircle,
  Heading1,
  AlignJustify,
  CalendarCheck,
  ChevronsRight,
  ChevronsLeft,
  Clock,
  UserCheck,
  User,
  MapPin,
  MessageCircle,
  History,
  LayoutGrid,
  Crown,
  Sparkles,
  Flame,
  X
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

type BlockType = 
  | "HERO" 
  | "HEADLINE" 
  | "TEXT" 
  | "IMAGE" 
  | "BUTTON" 
  | "LIST" 
  | "QUOTE" 
  | "CODE" 
  | "DETAILS" 
  | "TABLE" 
  | "VERSE" 
  | "SEPARATOR"
  | "GALLERY"
  | "AUDIO"
  | "COVER"
  | "FILE"
  | "MEDIA_TEXT"
  | "VIDEO"
  | "COLUMNS"
  | "GROUP"
  | "ROW"
  | "STACK"
  | "BUTTONS"
  | "SPACER"
  | "WIDGET_ARCHIVES"
  | "WIDGET_CALENDAR"
  | "WIDGET_TERMS"
  | "WIDGET_CATEGORIES"
  | "CUSTOM_HTML"
  | "WIDGET_COMMENTS"
  | "WIDGET_POSTS"
  | "WIDGET_PAGES"
  | "WIDGET_RSS"
  | "WIDGET_SEARCH"
  | "SHORTCODE"
  | "SOCIAL_ICONS"
  | "TAG_CLOUD"
  | "THEME_NAV"
  | "THEME_LOGO"
  | "THEME_SITE_TITLE"
  | "THEME_SITE_TAGLINE"
  | "THEME_QUERY_LOOP"
  | "THEME_AVATAR"
  | "POST_TITLE"
  | "POST_EXCERPT"
  | "POST_FEATURED_IMAGE"
  | "POST_AUTHOR"
  | "POST_AUTHOR_NAME"
  | "POST_COMMENTS_COUNT"
  | "POST_COMMENTS_LINK"
  | "POST_DATE"
  | "POST_DATE_PUBLISHED"
  | "POST_DATE_MODIFIED"
  | "POST_CATEGORIES"
  | "POST_TAGS"
  | "POST_NEXT"
  | "POST_PREV"
  | "POST_READ_TIME"
  | "FOUNDERS_GRID"
  | "LEADERSHIP_REGISTRY";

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

  const isLanding = pageId === 'landing';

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
    } else if (isLanding) {
      // Default Title for Landing if new
      setTitle("Primary Landing Grid");
      setSlug("home");
      setStatus("PUBLISHED");
    }
  }, [pageData, isLanding]);

  const handleSave = async () => {
    if (!title.trim() || (!slug.trim() && !isLanding)) {
      toast({ variant: "destructive", title: "Signals Incomplete", description: "Title and Slug are mandatory coordinates." });
      return;
    }

    setLoading(true);
    try {
      await setDoc(pageRef, {
        id: pageId,
        title,
        slug: isLanding ? 'home' : slug.toLowerCase().replace(/\s+/g, '-'),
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
      subValue: type === "BUTTON" ? "https://" : type === "MEDIA_TEXT" ? "Briefing text..." : type === "SPACER" ? "40" : "",
      style: type === "HEADLINE" ? "h2" : type === "MEDIA_TEXT" ? "image-left" : "default"
    };

    if (type === 'POST_READ_TIME') newBlock.value = "15 mins";
    if (type === 'THEME_SITE_TITLE') newBlock.value = "Kingdom Family Hubs";
    if (type === 'THEME_SITE_TAGLINE') newBlock.value = "Transforming Non-Extinct into Existence";

    setBlocks([...blocks, newBlock]);
    
    setTimeout(() => {
      const scrollElement = document.getElementById('blocks-container');
      if (scrollElement) scrollElement.scrollTo({ top: scrollElement.scrollHeight, behavior: 'smooth' });
    }, 100);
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

  const handleMediaUpload = async (blockId: string, e: React.ChangeEvent<HTMLInputElement>, isMulti: boolean = false) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(blockId);
    try {
      if (isMulti) {
        const uploadPromises = Array.from(files).map(async (file, i) => {
          const signalId = `page_block_${blockId}_${Date.now()}_${i}`;
          return await storeMedia(signalId, file);
        });
        const results = await Promise.all(uploadPromises);
        const currentVal = blocks.find(b => b.id === blockId)?.value || "";
        const combined = [currentVal, ...results].filter(Boolean).join(',');
        updateBlock(blockId, { value: combined });
      } else {
        const file = files[0];
        const signalId = `page_block_${blockId}_${Date.now()}`;
        await storeMedia(signalId, file);
        updateBlock(blockId, { value: signalId });
      }
      toast({ title: "Signal Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Capture Failed" });
    } finally {
      setIsUploading(null);
    }
  };

  if (initialLoading) return <div className="p-40 text-center opacity-20"><Loader2 className="animate-spin h-10 w-10 mx-auto text-primary" /></div>;

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-6 px-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 w-full md:w-auto" onClick={() => router.push('/dashboard/admin/pages')}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back to Registry
          </Button>
          <div className="flex items-center gap-4 w-full md:w-auto">
            <Badge className={cn(
              "font-black text-[9px] uppercase px-4 py-1.5 rounded-full hidden sm:block",
              status === 'PUBLISHED' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'
            )}>
              {status}
            </Badge>
            <Button onClick={handleSave} disabled={loading} className="h-11 px-8 rounded-xl bg-[#0b0e14] text-white font-black uppercase text-[10px] shadow-xl flex-1 md:flex-none">
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2 text-primary" />} 
              Sync Coordinates
            </Button>
          </div>
        </div>
        <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900 px-2">{isLanding ? 'Home Architect' : 'Page Architect'}</h2>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-2">
        <div className="lg:col-span-4 space-y-6">
          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50 lg:sticky lg:top-24 max-h-[85vh] flex flex-col">
            <ScrollArea className="flex-1 -mr-2 pr-2">
              <div className="space-y-10">
                <div className="space-y-4">
                  <h3 className="text-xl font-black uppercase italic text-primary flex items-center gap-3">
                    <ShieldCheck className="h-6 w-6" /> Primary Intel
                  </h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Page Title</Label>
                      <Input value={title} onChange={e => setTitle(e.target.value)} className="h-12 bg-slate-50 rounded-xl" placeholder="e.g. Outreach 2026" />
                    </div>
                    {!isLanding && (
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">URL Slug (/p/slug)</Label>
                        <Input value={slug} onChange={e => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))} className="h-12 bg-slate-50 rounded-xl" placeholder="outreach-2026" />
                      </div>
                    )}
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Status</Label>
                      <Select value={status} onValueChange={setStatus}>
                        <SelectTrigger className="h-12 bg-slate-50 rounded-xl font-bold text-[10px]"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] text-white">
                          <SelectItem value="DRAFT">DRAFT</SelectItem>
                          <SelectItem value="PUBLISHED">PUBLISHED</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-100">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-[0.2em] mb-6">Institutional Layouts</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" onClick={() => addBlock("FOUNDERS_GRID")} className="h-14 rounded-xl border-2 font-black uppercase text-[7px] flex flex-col items-center justify-center gap-1 p-1">
                      <Crown className="h-4 w-4 text-accent" />
                      Founders Grid
                    </Button>
                    <Button variant="outline" onClick={() => addBlock("LEADERSHIP_REGISTRY")} className="h-14 rounded-xl border-2 font-black uppercase text-[7px] flex flex-col items-center justify-center gap-1 p-1">
                      <Users className="h-4 w-4 text-primary" />
                      Leadership Roster
                    </Button>
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-100">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-[0.2em] mb-6">Theme & Post Intelligence</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "THEME_NAV", label: "Navigation", icon: Compass },
                      { id: "THEME_LOGO", label: "Site Logo", icon: Zap },
                      { id: "THEME_SITE_TITLE", label: "Site Title", icon: MapPin },
                      { id: "THEME_SITE_TAGLINE", label: "Tagline", icon: AlignJustify },
                      { id: "THEME_QUERY_LOOP", label: "Query Loop", icon: Layers },
                      { id: "THEME_AVATAR", label: "Avatar", icon: UserCircle },
                      { id: "POST_TITLE", label: "Title", icon: Heading1 },
                      { id: "POST_EXCERPT", label: "Excerpt", icon: AlignJustify },
                      { id: "POST_FEATURED_IMAGE", label: "Featured Image", icon: ImageIcon },
                      { id: "POST_AUTHOR", label: "Author", icon: User },
                      { id: "POST_AUTHOR_NAME", label: "Author Name", icon: UserCheck },
                      { id: "POST_COMMENTS_COUNT", label: "Comments Count", icon: MessageCircle },
                      { id: "POST_COMMENTS_LINK", label: "Comments Link", icon: MessageSquare },
                      { id: "POST_DATE", label: "Date", icon: CalendarIcon },
                      { id: "POST_DATE_PUBLISHED", label: "Post Date", icon: CalendarCheck },
                      { id: "POST_DATE_MODIFIED", label: "Modified Date", icon: History },
                      { id: "POST_CATEGORIES", label: "Categories", icon: LayoutGrid },
                      { id: "POST_TAGS", label: "Tags", icon: Tag },
                      { id: "POST_PREV", label: "Previous", icon: ChevronsLeft },
                      { id: "POST_NEXT", label: "Next", icon: ChevronsRight },
                      { id: "POST_READ_TIME", label: "Read Time", icon: Clock },
                    ].map((btn) => (
                      <Button key={btn.id} variant="outline" onClick={() => addBlock(btn.id as BlockType)} className="h-14 rounded-xl border-2 font-black uppercase text-[7px] flex flex-col items-center justify-center gap-1 p-1">
                        <btn.icon className="h-4 w-4 text-primary" />
                        <span className="truncate w-full text-center px-1">{btn.label}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-100">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-[0.2em] mb-6">Media Signals</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "IMAGE", label: "Image", icon: Camera },
                      { id: "GALLERY", label: "Gallery", icon: ImageIcon },
                      { id: "AUDIO", label: "Audio", icon: Music },
                      { id: "COVER", label: "Cover", icon: Layers },
                      { id: "FILE", label: "File", icon: Files },
                      { id: "MEDIA_TEXT", label: "Media & Text", icon: LayoutTemplate },
                      { id: "VIDEO", label: "Video", icon: MonitorPlay }
                    ].map((btn) => (
                      <Button key={btn.id} variant="outline" onClick={() => addBlock(btn.id as BlockType)} className="h-14 rounded-xl border-2 font-black uppercase text-[7px] flex flex-col items-center justify-center gap-1 p-1">
                        <btn.icon className="h-4 w-4 text-primary" />
                        {btn.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-100">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-[0.2em] mb-6">Structural Blocks</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "HERO", label: "Hero", icon: Zap },
                      { id: "HEADLINE", label: "Head", icon: Type },
                      { id: "TEXT", label: "Text", icon: FileText },
                      { id: "DETAILS", label: "Accordion", icon: ChevronDown },
                      { id: "BUTTONS", label: "Buttons", icon: ArrowRight },
                      { id: "COLUMNS", label: "Columns", icon: ColumnsIcon },
                      { id: "GROUP", label: "Group", icon: Square },
                      { id: "ROW", label: "Row", icon: Rows },
                      { id: "STACK", label: "Stack", icon: Layers },
                      { id: "LIST", label: "List", icon: List },
                      { id: "QUOTE", label: "Quote", icon: Quote },
                      { id: "TABLE", label: "Table", icon: TableIcon },
                      { id: "VERSE", label: "Verse", icon: BookOpen },
                      { id: "SEPARATOR", label: "Separator", icon: Minus },
                      { id: "SPACER", label: "Spacer", icon: Maximize2 }
                    ].map((btn) => (
                      <Button key={btn.id} variant="outline" onClick={() => addBlock(btn.id as BlockType)} className="h-14 rounded-xl border-2 font-black uppercase text-[7px] flex flex-col items-center justify-center gap-1 p-1">
                        <btn.icon className="h-4 w-4 text-primary" />
                        {btn.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-100 pb-10">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-[0.2em] mb-6">Widgets & Specialized</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "WIDGET_ARCHIVES", label: "Archives", icon: Archive },
                      { id: "WIDGET_CALENDAR", label: "Calendar", icon: CalendarIcon },
                      { id: "WIDGET_TERMS", label: "Terms List", icon: List },
                      { id: "WIDGET_CATEGORIES", label: "Categories", icon: Tag },
                      { id: "CUSTOM_HTML", label: "HTML", icon: Terminal },
                      { id: "WIDGET_COMMENTS", label: "Comments", icon: MessageSquare },
                      { id: "WIDGET_POSTS", label: "Latest Posts", icon: Files },
                      { id: "WIDGET_PAGES", label: "Page List", icon: Layout },
                      { id: "WIDGET_RSS", label: "RSS", icon: Rss },
                      { id: "WIDGET_SEARCH", label: "Search", icon: Search },
                      { id: "SHORTCODE", label: "Shortcode", icon: Code },
                      { id: "SOCIAL_ICONS", label: "Social Icons", icon: Share2 },
                      { id: "TAG_CLOUD", label: "Tag Cloud", icon: Hash }
                    ].map((btn) => (
                      <Button key={btn.id} variant="outline" onClick={() => addBlock(btn.id as BlockType)} className="h-14 rounded-xl border-2 font-black uppercase text-[7px] flex flex-col items-center justify-center gap-1 p-1">
                        <btn.icon className="h-4 w-4 text-primary" />
                        {btn.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollArea>
          </Card>
        </div>

        <div className="lg:col-span-8">
          <div id="blocks-container" className="space-y-6">
            {blocks.length === 0 ? (
              <div className="text-center py-40 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                <Layout className="h-16 w-16 mx-auto text-slate-100 mb-4" />
                <h3 className="text-xl font-black uppercase italic text-slate-200">Grid Empty</h3>
                <p className="text-[10px] font-black uppercase text-slate-400 mt-2">Initialize architecture from the palette.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {blocks.map((block, idx) => (
                  <Card key={block.id} className="rounded-[2rem] border-none shadow-md bg-white overflow-hidden border border-slate-50 group animate-in slide-in-from-left duration-500">
                    <CardHeader className="p-4 bg-slate-50 border-b border-slate-100 flex flex-row items-center justify-between">
                       <div className="flex items-center gap-3">
                          <Badge className="bg-[#0b0e14] text-white font-black text-[7px] uppercase px-3 py-1">BLOCK 0{idx + 1}</Badge>
                          <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">{block.type}</span>
                       </div>
                       <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => moveBlock(idx, "UP")} disabled={idx === 0}><MoveUp className="h-3.5 w-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => moveBlock(idx, "DOWN")} disabled={idx === blocks.length - 1}><MoveDown className="h-3.5 w-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-red-500 hover:bg-red-50" onClick={() => removeBlock(block.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                       </div>
                    </CardHeader>
                    <CardContent className="p-8">
                       {/* Institutional Layouts: Founders & Registry */}
                       {(block.type === 'FOUNDERS_GRID' || block.type === 'LEADERSHIP_REGISTRY') && (
                         <div className="py-10 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                            <div className="h-12 w-12 rounded-xl bg-white flex items-center justify-center mx-auto mb-4 shadow-sm">
                               {block.type === 'FOUNDERS_GRID' ? <Crown className="h-6 w-6 text-accent" /> : <Users className="h-6 w-6 text-primary" />}
                            </div>
                            <h5 className="font-black uppercase italic text-sm text-slate-900">{block.type.replace('_', ' ')}</h5>
                            <p className="text-[9px] font-black uppercase text-slate-400 mt-2">Dynamic Grid Sync: ACTIVE</p>
                            <p className="text-[8px] text-slate-500 italic mt-4 px-10">"This block automatically renders established personnel from the Grid Security terminal."</p>
                         </div>
                       )}

                       {/* Common Media Upload Logic for various blocks */}
                       {(block.type === 'IMAGE' || block.type === 'COVER' || block.type === 'AUDIO' || block.type === 'FILE' || block.type === 'POST_FEATURED_IMAGE' || block.type === 'THEME_LOGO') && (
                         <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase text-slate-400">Dispatch {block.type}</Label>
                            <div 
                              className="aspect-video bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-3 cursor-pointer overflow-hidden group/img relative"
                              onClick={() => !isUploading && fileInputRef.current?.click()}
                            >
                               <MediaPreview mediaId={block.value} type={block.type === 'AUDIO' ? 'AUDIO' : block.type === 'FILE' ? 'FILE' : 'IMAGE'} />
                               {isUploading === block.id && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
                            </div>
                            <input type="file" ref={fileInputRef} className="hidden" accept={block.type === 'AUDIO' ? 'audio/*' : block.type === 'FILE' ? '*' : 'image/*'} onChange={e => handleMediaUpload(block.id, e)} />
                            <Input placeholder={block.type === 'FILE' ? "File Label" : block.type === 'COVER' ? "Overlay Text" : "ID or Caption"} className="h-11 bg-slate-50 border-none rounded-xl" value={block.subValue} onChange={e => updateBlock(block.id, { subValue: e.target.value })} />
                         </div>
                       )}

                       {block.type === 'GALLERY' && (
                         <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase text-slate-400">Multi-Signal Gallery</Label>
                            <div className="grid grid-cols-4 gap-2">
                               {block.value.split(',').filter(Boolean).map((id: string, i: number) => (
                                 <div key={i} className="aspect-square rounded-xl bg-slate-100 overflow-hidden relative">
                                    <BlockImage mediaId={id} />
                                    <button onClick={() => updateBlock(block.id, { value: block.value.split(',').filter((x: string) => x !== id).join(',') })} className="absolute top-1 right-1 bg-black/40 text-white rounded-full p-1"><X className="h-3 w-3" /></button>
                                 </div>
                               ))}
                               <Button onClick={() => fileInputRef.current?.click()} variant="outline" className="aspect-square rounded-xl border-dashed border-2 flex flex-col gap-1">
                                  <Plus className="h-4 w-4" />
                                  <span className="text-[7px]">Add</span>
                               </Button>
                            </div>
                            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" multiple onChange={e => handleMediaUpload(block.id, e, true)} />
                         </div>
                       )}

                       {(block.type === 'POST_TITLE' || block.type === 'THEME_SITE_TITLE' || block.type === 'THEME_SITE_TAGLINE' || block.type === 'POST_AUTHOR_NAME' || block.type === 'POST_READ_TIME') && (
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase text-slate-500">{block.type} Preview Text</Label>
                            <Input value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} className="h-12 bg-slate-50 rounded-xl" />
                         </div>
                       )}

                       {block.type === 'MEDIA_TEXT' && (
                         <div className="space-y-4">
                            <div className="flex gap-4">
                               <div className="w-1/3 aspect-square bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer relative overflow-hidden" onClick={() => fileInputRef.current?.click()}>
                                  <MediaPreview mediaId={block.value} type="IMAGE" />
                                  {isUploading === block.id && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div>}
                               </div>
                               <Textarea placeholder="Section intelligence..." className="flex-1 bg-slate-50 border-none rounded-2xl p-4 text-xs" value={block.subValue} onChange={e => updateBlock(block.id, { subValue: e.target.value })} />
                            </div>
                            <Select value={block.style} onValueChange={v => updateBlock(block.id, { style: v })}>
                               <SelectTrigger className="w-full h-11 bg-slate-50 border-none rounded-xl text-[10px] uppercase font-black"><SelectValue /></SelectTrigger>
                               <SelectContent><SelectItem value="image-left">IMAGE LEFT</SelectItem><SelectItem value="image-right">IMAGE RIGHT</SelectItem></SelectContent>
                            </Select>
                            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={e => handleMediaUpload(block.id, e)} />
                         </div>
                       )}

                       {block.type === 'VIDEO' && (
                         <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase text-slate-400">Video Coordinate (YouTube/Vimeo)</Label>
                            <Input placeholder="https://youtube.com/..." className="h-11 bg-slate-50 border-none rounded-xl text-xs" value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} />
                         </div>
                       )}

                       {block.type === 'COLUMNS' && (
                         <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                               <Label className="text-[8px] font-black uppercase text-slate-400">Left Coordinate</Label>
                               <Textarea className="min-h-[150px] bg-slate-50 border-none rounded-xl p-4 text-xs" value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                               <Label className="text-[8px] font-black uppercase text-slate-400">Right Coordinate</Label>
                               <Textarea className="min-h-[150px] bg-slate-50 border-none rounded-xl p-4 text-xs" value={block.subValue} onChange={e => updateBlock(block.id, { subValue: e.target.value })} />
                            </div>
                         </div>
                       )}

                       {block.type === 'BUTTONS' && (
                         <div className="space-y-2">
                            <Label className="text-[8px] font-black uppercase text-slate-400">Signal Roster (Format: Label|URL, Label|URL)</Label>
                            <Input placeholder="Join Now|/login, Read More|/mandate" className="h-11 bg-slate-50 border-none rounded-xl text-xs" value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} />
                         </div>
                       )}

                       {block.type === 'SPACER' && (
                         <div className="space-y-2">
                            <Label className="text-[8px] font-black uppercase text-slate-400">Spacer Height (px)</Label>
                            <Input type="number" className="h-10 bg-slate-50 border-none rounded-xl" value={block.subValue} onChange={e => updateBlock(block.id, { subValue: e.target.value })} />
                         </div>
                       )}

                       {block.type === 'SOCIAL_ICONS' && (
                         <div className="space-y-2">
                            <Label className="text-[8px] font-black uppercase text-slate-400">Social Roster (Format: Platform|URL, Platform|URL)</Label>
                            <Input placeholder="Facebook|https://..., Instagram|https://..." className="h-11 bg-slate-50 border-none rounded-xl text-xs" value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} />
                         </div>
                       )}

                       {(block.type === 'CUSTOM_HTML' || block.type === 'SHORTCODE') && (
                         <div className="space-y-2">
                            <Label className="text-[8px] font-black uppercase text-slate-400">{block.type} Content</Label>
                            <Textarea className="min-h-[150px] bg-slate-900 text-emerald-400 font-mono text-xs p-4 rounded-xl border-none" value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} />
                         </div>
                       )}

                       {/* Standard Blocks (HERO, HEADLINE, TEXT, etc.) preserved from original protocol */}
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

                       {block.type === 'LIST' && (
                         <Textarea placeholder="Item 1&#10;Item 2" className="min-h-[120px] bg-slate-50 border-none rounded-xl p-4 text-sm" value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} />
                       )}

                       {block.type === 'DETAILS' && (
                         <div className="space-y-4">
                            <Input placeholder="Accordion Label" className="h-11 font-black uppercase bg-slate-50 border-none rounded-xl" value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} />
                            <Textarea placeholder="Detailed content..." className="min-h-[100px] bg-slate-50 border-none rounded-xl p-4 text-xs italic" value={block.subValue} onChange={e => updateBlock(block.id, { subValue: e.target.value })} />
                         </div>
                       )}

                       {block.type === 'QUOTE' && (
                         <div className="space-y-4">
                            <Textarea placeholder="Quote content..." className="min-h-[100px] bg-slate-50 border-none rounded-xl p-6 italic font-medium" value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} />
                            <Input placeholder="Reference" className="h-11 bg-slate-50 border-none rounded-xl text-[10px] font-black uppercase" value={block.subValue} onChange={e => updateBlock(block.id, { subValue: e.target.value })} />
                         </div>
                       )}
                       
                       {/* Container types use value for content and style for basic variations */}
                       {(block.type === 'GROUP' || block.type === 'ROW' || block.type === 'STACK') && (
                         <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase text-slate-400">{block.type} Content (Markdown/Text)</Label>
                            <Textarea className="min-h-[150px] bg-slate-50 border-none rounded-xl p-6 text-sm" value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} />
                         </div>
                       )}

                       {block.type === 'VERSE' && (
                         <div className="space-y-4">
                            <Textarea placeholder="Scripture text..." className="min-h-[80px] bg-slate-50 border-none rounded-xl p-6 font-black italic text-lg" value={block.value} onChange={e => updateBlock(block.id, { value: e.target.value })} />
                            <Input placeholder="Reference" className="h-11 bg-slate-50 border-none rounded-xl text-[10px] font-black uppercase" value={block.subValue} onChange={e => updateBlock(block.id, { subValue: e.target.value })} />
                         </div>
                       )}

                       {block.type === 'SEPARATOR' && (
                         <div className="flex flex-col items-center py-6">
                            <div className="w-full h-px bg-slate-100" />
                            <Badge className="bg-slate-50 text-slate-300 font-black text-[7px] uppercase tracking-[0.5em] mt-2 border-none">Divisional Signal</Badge>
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

function MediaPreview({ mediaId, type }: { mediaId?: string, type: 'IMAGE' | 'AUDIO' | 'FILE' }) {
  const url = useResolvedMedia(mediaId);
  if (!mediaId) {
    const Icon = type === 'AUDIO' ? Music : type === 'FILE' ? Files : Camera;
    return (
      <>
        <Icon className="h-12 w-12 text-slate-200" />
        <span className="text-[9px] font-black uppercase text-slate-400">Dispatch {type} Unit</span>
      </>
    );
  }
  if (type === 'IMAGE') return <img src={url} className="w-full h-full object-cover" alt="Block Preview" />;
  return (
    <div className="flex flex-col items-center gap-2">
       <CheckCircle2 className="h-10 w-10 text-emerald-500" />
       <span className="text-[10px] font-black uppercase text-emerald-600">Signal Archived</span>
    </div>
  );
}

function BlockImage({ mediaId }: { mediaId: string }) {
  const url = useResolvedMedia(mediaId);
  return <img src={url} className="w-full h-full object-cover" alt="" />;
}

function X({ className }: { className?: string }) {
  return <Trash2 className={className} />;
}
