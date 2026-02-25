"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageSquare, Share2, Image as ImageIcon, Send, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const INITIAL_POSTS = [
  {
    id: 1,
    author: "Samuel O'Neill",
    role: "Global Hub Lead",
    avatar: "https://picsum.photos/seed/leader/100/100",
    content: "The expansion in London Central has been nothing short of supernatural. We are witnessing the first fruits of the 2024 Mandate. Every family is a hub of light.",
    timestamp: "2h ago",
    likes: 42,
    hasLiked: false,
    image: "https://picsum.photos/seed/hubpost1/1200/600"
  },
  {
    id: 2,
    author: "Evelyn Tan",
    role: "Hub Coordinator",
    avatar: "https://picsum.photos/seed/user5/100/100",
    content: "Strategic intercession at 5 AM this morning was powerful. The Singapore East Hub is standing in the gap for our local schools this week.",
    timestamp: "5h ago",
    likes: 28,
    hasLiked: true,
  }
];

export default function CommunityFeed() {
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [newPost, setNewPost] = useState("");

  const handleLike = (id: number) => {
    setPosts(posts.map(post => {
      if (post.id === id) {
        return {
          ...post,
          likes: post.hasLiked ? post.likes - 1 : post.likes + 1,
          hasLiked: !post.hasLiked
        };
      }
      return post;
    }));
  };

  const submitPost = () => {
    if (!newPost.trim()) return;
    const post = {
      id: Date.now(),
      author: "Citizen Admin",
      role: "Administrator",
      avatar: "https://picsum.photos/seed/currentuser/100/100",
      content: newPost,
      timestamp: "Just now",
      likes: 0,
      hasLiked: false
    };
    setPosts([post, ...posts]);
    setNewPost("");
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8 animate-fade-in">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-primary font-bold tracking-widest text-xs uppercase">
          <ShieldCheck className="h-4 w-4" />
          The Network
        </div>
        <h2 className="text-4xl md:text-5xl font-black">Citizen Feed</h2>
        <p className="text-muted-foreground font-medium">Global intelligence and community updates from the Hub network.</p>
      </header>

      <Card className="shadow-2xl border-none ring-1 ring-primary/5 bg-white">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <Avatar className="h-12 w-12 ring-2 ring-primary/10">
              <AvatarImage src="https://picsum.photos/seed/currentuser/100/100" />
              <AvatarFallback>AU</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-4">
              <Textarea 
                placeholder="Share a report from your Hub..." 
                className="resize-none min-h-[120px] border-none focus-visible:ring-0 text-lg placeholder:text-muted-foreground/50"
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
              />
              <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                <Button variant="ghost" size="sm" className="text-muted-foreground rounded-full hover:bg-slate-50">
                  <ImageIcon className="h-5 w-5 mr-2 text-primary/60" />
                  Attach Intel
                </Button>
                <Button onClick={submitPost} disabled={!newPost.trim()} className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 rounded-full font-bold uppercase tracking-widest text-xs h-10 shadow-lg shadow-primary/20">
                  <Send className="h-4 w-4 mr-2" />
                  Post Report
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-8">
        {posts.map((post) => (
          <Card key={post.id} className="overflow-hidden shadow-xl border-none ring-1 ring-primary/5 bg-white transition-all hover:ring-primary/20">
            <CardHeader className="flex flex-row items-center gap-4 py-5 px-6">
              <Avatar className="h-10 w-10 ring-1 ring-slate-100">
                <AvatarImage src={post.avatar} />
                <AvatarFallback>{post.author[0]}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">{post.author}</span>
                  <Badge variant="secondary" className="text-[9px] h-4 px-2 font-black uppercase tracking-tighter bg-indigo-50 text-primary border-none">{post.role}</Badge>
                </div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{post.timestamp}</span>
              </div>
            </CardHeader>
            <CardContent className="px-6 py-2">
              <p className="text-lg text-slate-700 leading-relaxed whitespace-pre-wrap font-medium">
                {post.content}
              </p>
              {post.image && (
                <div className="mt-6 rounded-2xl overflow-hidden border border-slate-100 shadow-inner">
                  <img src={post.image} alt="Report content" className="w-full object-cover max-h-[500px]" />
                </div>
              )}
            </CardContent>
            <CardFooter className="px-6 py-4 border-t border-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`flex items-center gap-2 rounded-full transition-all ${post.hasLiked ? 'text-red-500 bg-red-50 hover:bg-red-100' : 'text-muted-foreground hover:bg-slate-100'}`}
                  onClick={() => handleLike(post.id)}
                >
                  <Heart className={`h-4 w-4 ${post.hasLiked ? 'fill-current' : ''}`} />
                  <span className="font-bold text-xs">{post.likes}</span>
                </Button>
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:bg-slate-100 rounded-full px-4">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  <span className="font-bold text-xs">Response</span>
                </Button>
              </div>
              <Button variant="ghost" size="icon" className="text-muted-foreground rounded-full">
                <Share2 className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}