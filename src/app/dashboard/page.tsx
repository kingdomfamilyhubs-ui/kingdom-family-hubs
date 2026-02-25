
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageSquare, Share2, Image as ImageIcon, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const INITIAL_POSTS = [
  {
    id: 1,
    author: "Sarah Johnson",
    role: "Hub Leader",
    avatar: "https://picsum.photos/seed/user1/100/100",
    content: "We had an amazing gathering at the Northside Hub yesterday! So many new faces joined our community. Feeling blessed by the growth we are seeing.",
    timestamp: "2 hours ago",
    likes: 12,
    hasLiked: false,
    image: "https://picsum.photos/seed/post1/800/400"
  },
  {
    id: 2,
    author: "Mark Davis",
    role: "Member",
    avatar: "https://picsum.photos/seed/user2/100/100",
    content: "Just finished the 'Foundations of Faith' module in the Academy. Highly recommend it to anyone looking to deepen their understanding of our core values!",
    timestamp: "5 hours ago",
    likes: 8,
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
      author: "Admin User",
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
    <div className="max-w-3xl mx-auto p-6 space-y-8 animate-fade-in">
      <header className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold font-headline text-primary">Community Feed</h2>
        <p className="text-muted-foreground">Connect and engage with your community members.</p>
      </header>

      <Card className="shadow-md border-none ring-1 ring-border">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <Avatar>
              <AvatarImage src="https://picsum.photos/seed/currentuser/100/100" />
              <AvatarFallback>AU</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-3">
              <Textarea 
                placeholder="What's on your mind today?" 
                className="resize-none min-h-[100px] border-none focus-visible:ring-0 text-lg"
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
              />
              <div className="flex justify-between items-center pt-2 border-t">
                <Button variant="ghost" size="sm" className="text-muted-foreground">
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Add Photo
                </Button>
                <Button onClick={submitPost} disabled={!newPost.trim()} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Send className="h-4 w-4 mr-2" />
                  Post
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {posts.map((post) => (
          <Card key={post.id} className="overflow-hidden shadow-sm border-none ring-1 ring-border">
            <CardHeader className="flex flex-row items-center gap-4 py-4 px-6">
              <Avatar>
                <AvatarImage src={post.avatar} />
                <AvatarFallback>{post.author[0]}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">{post.author}</span>
                  <Badge variant="secondary" className="text-[10px] h-4 px-1">{post.role}</Badge>
                </div>
                <span className="text-xs text-muted-foreground">{post.timestamp}</span>
              </div>
            </CardHeader>
            <CardContent className="px-6 py-2">
              <p className="text-base text-card-foreground leading-relaxed whitespace-pre-wrap">
                {post.content}
              </p>
              {post.image && (
                <div className="mt-4 rounded-lg overflow-hidden border">
                  <img src={post.image} alt="Post content" className="w-full object-cover max-h-[400px]" />
                </div>
              )}
            </CardContent>
            <CardFooter className="px-6 py-4 border-t flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`flex items-center gap-1.5 transition-colors ${post.hasLiked ? 'text-red-500 bg-red-50 hover:bg-red-100 hover:text-red-600' : 'text-muted-foreground'}`}
                  onClick={() => handleLike(post.id)}
                >
                  <Heart className={`h-4 w-4 ${post.hasLiked ? 'fill-current' : ''}`} />
                  <span>{post.likes}</span>
                </Button>
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:bg-secondary/50">
                  <MessageSquare className="h-4 w-4 mr-1.5" />
                  Comment
                </Button>
              </div>
              <Button variant="ghost" size="sm" className="text-muted-foreground">
                <Share2 className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
