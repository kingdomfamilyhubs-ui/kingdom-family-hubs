
"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Settings, LogOut, User as UserIcon, ShieldCheck, Bell, CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function ProfilePage() {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8 animate-fade-in">
      <header className="flex flex-col md:flex-row items-center gap-6 bg-white p-8 rounded-3xl shadow-sm border border-primary/5">
        <Avatar className="h-32 w-32 border-4 border-white shadow-xl ring-1 ring-primary/10">
          <AvatarImage src="https://picsum.photos/seed/currentuser/200/200" />
          <AvatarFallback>AU</AvatarFallback>
        </Avatar>
        <div className="flex-1 text-center md:text-left space-y-2">
          <div className="flex items-center justify-center md:justify-start gap-3">
            <h2 className="text-4xl font-bold font-headline text-primary">Admin User</h2>
            <Badge variant="secondary" className="bg-primary/10 text-primary border-none">Administrator</Badge>
          </div>
          <p className="text-muted-foreground text-lg">Citizen of the Kingdom Hub • Joined Oct 2023</p>
          <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-4">
            <Button className="rounded-full px-6">Edit Profile</Button>
            <Button variant="outline" className="rounded-full px-6 text-destructive hover:bg-destructive/5">
              <LogOut className="h-4 w-4 mr-2" /> 
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 border-none ring-1 ring-border shadow-sm rounded-3xl">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <UserIcon className="h-5 w-5 text-primary" />
              Account Details
            </CardTitle>
            <CardDescription>Manage your personal information and contact details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Email Address</label>
                <p className="font-medium text-lg">admin@kingdom.hub</p>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Hub Location</label>
                <p className="font-medium text-lg">London Central Hub</p>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Phone</label>
                <p className="font-medium text-lg">+44 20 7946 0958</p>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Role</label>
                <p className="font-medium text-lg">Global Coordinator</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-none ring-1 ring-border shadow-sm rounded-3xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Settings className="h-5 w-5 text-primary" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="ghost" className="w-full justify-start hover:bg-primary/5 rounded-xl">
                <Bell className="h-4 w-4 mr-3 text-muted-foreground" />
                Notifications
              </Button>
              <Button variant="ghost" className="w-full justify-start hover:bg-primary/5 rounded-xl">
                <ShieldCheck className="h-4 w-4 mr-3 text-muted-foreground" />
                Privacy & Security
              </Button>
              <Button variant="ghost" className="w-full justify-start hover:bg-primary/5 rounded-xl">
                <CreditCard className="h-4 w-4 mr-3 text-muted-foreground" />
                Giving History
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none ring-1 ring-border shadow-sm rounded-3xl bg-primary text-primary-foreground">
            <CardContent className="p-6 space-y-4">
              <h4 className="font-bold text-lg leading-tight">Academy Progress</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold opacity-80 uppercase tracking-tighter">
                  <span>Course Completion</span>
                  <span>75%</span>
                </div>
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-white w-3/4" />
                </div>
              </div>
              <Button variant="secondary" size="sm" className="w-full bg-white text-primary font-bold rounded-xl">
                Continue Learning
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
