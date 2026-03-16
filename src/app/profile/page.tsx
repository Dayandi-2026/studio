"use client";

import { useSkinwiseStore } from '@/lib/store';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, Settings, LogOut, ChevronRight, UserCircle, Droplets, Calendar, Scale } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function ProfilePage() {
  const { profile } = useSkinwiseStore();

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <header className="px-6 pt-12 pb-6 flex justify-between items-center bg-white/50 backdrop-blur-md sticky top-0 z-10 border-b md:bg-transparent md:border-none">
        <div>
          <h1 className="text-2xl font-bold font-headline">My Profile</h1>
        </div>
        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
          <Settings size={20} />
        </div>
      </header>

      <main className="px-6 pt-6 space-y-8 max-w-2xl mx-auto pb-24">
        <section className="flex flex-col items-center">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary border-4 border-white shadow-xl">
            <UserCircle size={60} />
          </div>
          <h2 className="text-2xl font-bold mt-4">Skin Seeker</h2>
          <p className="text-sm text-muted-foreground">{profile.age} years old • {profile.gender}</p>
        </section>

        <section className="grid grid-cols-2 gap-4">
          <Card className="border-none shadow-sm bg-white rounded-3xl p-4 flex flex-col items-center text-center">
             <div className="w-10 h-10 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center mb-2">
               <Droplets size={20} />
             </div>
             <span className="text-xs text-muted-foreground uppercase tracking-tight">Skin Type</span>
             <span className="font-bold">{profile.skinType}</span>
          </Card>
          <Card className="border-none shadow-sm bg-white rounded-3xl p-4 flex flex-col items-center text-center">
             <div className="w-10 h-10 bg-green-50 text-green-500 rounded-xl flex items-center justify-center mb-2">
               <Scale size={20} />
             </div>
             <span className="text-xs text-muted-foreground uppercase tracking-tight">Weight</span>
             <span className="font-bold">{profile.weight} kg</span>
          </Card>
        </section>

        <section className="space-y-4">
          <h3 className="font-bold text-lg">Health Snapshot</h3>
          <Card className="border-none shadow-sm bg-white rounded-3xl overflow-hidden">
            <CardContent className="p-0">
              <div className="p-4 flex items-center justify-between border-b">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="h-10 w-10 flex items-center justify-center rounded-xl p-0 border-rose-100 bg-rose-50 text-rose-500">
                    <Calendar size={20} />
                  </Badge>
                  <div>
                    <p className="text-sm font-medium">Cycle Status</p>
                    <p className="text-xs text-muted-foreground capitalize">{profile.menstrualCycleStatus || 'Not tracked'}</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon"><ChevronRight size={18} /></Button>
              </div>

              <div className="p-4 flex flex-col gap-3">
                 <p className="text-sm font-medium">Recorded Concerns</p>
                 <div className="flex flex-wrap gap-2">
                    {profile.healthIssues.length > 0 ? (
                      profile.healthIssues.map(issue => (
                        <Badge key={issue} variant="secondary" className="bg-primary/10 text-primary border-none">
                          {issue}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground italic">None reported</span>
                    )}
                 </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="space-y-4">
          <Button variant="outline" className="w-full h-14 rounded-3xl border-rose-100 text-rose-500 hover:bg-rose-50 hover:text-rose-600 gap-2">
            <LogOut size={20} /> Logout Account
          </Button>
          <p className="text-[10px] text-center text-muted-foreground px-10">
            By using SkinWise AI, you agree to our Terms of Service. AI results are for advisory purposes only.
          </p>
        </section>
      </main>
    </div>
  );
}