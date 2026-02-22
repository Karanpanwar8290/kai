
"use client"

import { useHealthProfile } from '@/hooks/use-health-profile';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { User, Activity, Brain, Target, Calendar, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function Profile() {
  const { profile, loading, clearChat } = useHealthProfile();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Activity className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile.onboardingCompleted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <div className="p-8 bg-primary/10 rounded-full">
           <User className="w-16 h-16 text-primary" />
        </div>
        <h1 className="text-3xl font-headline font-bold">Complete Your Profile</h1>
        <p className="text-muted-foreground max-w-sm">You haven't finished your onboarding yet. Start the assessment to get personalized health guidance.</p>
        <Link href="/">
          <Button size="lg" className="rounded-2xl px-8 h-12 shadow-lg">Start Assessment</Button>
        </Link>
      </div>
    );
  }

  // Safe access fallbacks
  const medicalConditions = profile.medicalConditions || [];
  const lifestyleFactors = profile.lifestyleFactors || [];
  const healthGoals = profile.healthGoals || [];

  return (
    <div className="max-w-4xl mx-auto py-12 space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="flex flex-col md:flex-row items-center gap-8 bg-white/80 backdrop-blur-md p-8 rounded-3xl border border-white/50 shadow-xl">
        <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center text-primary relative border-4 border-white shadow-inner">
           <User className="w-16 h-16" />
           <div className="absolute bottom-1 right-1 bg-green-500 w-5 h-5 rounded-full border-4 border-white" />
        </div>
        <div className="text-center md:text-left space-y-2">
           <h1 className="text-3xl font-headline font-bold text-foreground">{profile.name || "User"}</h1>
           <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
             <Badge variant="secondary" className="px-3 py-1 rounded-full text-xs font-semibold">{profile.age || '—'} Years Old</Badge>
             <Badge variant="secondary" className="px-3 py-1 rounded-full text-xs font-semibold uppercase">{profile.gender || 'Unknown'}</Badge>
             <Badge variant="outline" className="px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
               <Calendar className="w-3 h-3" /> Member since Mar 2024
             </Badge>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Health Stats */}
        <Card className="rounded-3xl border-none shadow-lg bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Health Indicators
            </CardTitle>
            <CardDescription>Based on your latest assessment</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="space-y-2">
               <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Top Medical Conditions</span>
               <div className="flex flex-wrap gap-2">
                 {medicalConditions.length > 0 ? medicalConditions.map(c => (
                   <Badge key={c} variant="secondary" className="rounded-full">{c}</Badge>
                 )) : <span className="text-sm italic opacity-50">None reported</span>}
               </div>
             </div>
             <div className="space-y-2 pt-4 border-t">
               <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Lifestyle Factors</span>
               <div className="flex flex-wrap gap-2">
                 {lifestyleFactors.length > 0 ? lifestyleFactors.map(l => (
                   <Badge key={l} variant="secondary" className="rounded-full">{l}</Badge>
                 )) : <span className="text-sm italic opacity-50">None reported</span>}
               </div>
             </div>
          </CardContent>
        </Card>

        {/* Goals & Wellbeing */}
        <Card className="rounded-3xl border-none shadow-lg bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Health Goals
            </CardTitle>
            <CardDescription>What you're working towards</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
             <div className="space-y-3">
               {healthGoals.length > 0 ? healthGoals.map((goal, i) => (
                 <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-secondary/20 group hover:bg-secondary/40 transition-colors">
                   <div className="w-2 h-2 rounded-full bg-primary" />
                   <span className="text-sm font-medium">{goal}</span>
                 </div>
               )) : <span className="text-sm italic opacity-50">No goals set yet</span>}
             </div>
             
             <div className="space-y-2 pt-4 border-t">
               <div className="flex items-center gap-2 text-primary">
                 <Brain className="w-5 h-5" />
                 <span className="text-sm font-bold uppercase tracking-wider">Wellbeing Notes</span>
               </div>
               <p className="text-sm leading-relaxed text-muted-foreground bg-secondary/10 p-4 rounded-2xl italic">
                 "{profile.mentalWellbeingNotes || "No notes provided yet."}"
               </p>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Account Settings / Privacy */}
      <div className="bg-destructive/5 rounded-3xl p-8 border border-destructive/10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center md:text-left">
          <h3 className="text-xl font-headline font-bold text-destructive flex items-center justify-center md:justify-start gap-2">
            <Trash2 className="w-5 h-5" /> Danger Zone
          </h3>
          <p className="text-sm text-muted-foreground">Clear your chat history and personalized recommendations.</p>
        </div>
        <Button 
          variant="destructive" 
          onClick={() => {
            if (confirm("Are you sure? This will delete all your conversations with Kai.")) {
              clearChat();
            }
          }}
          className="rounded-2xl px-8"
        >
          Clear Chat History
        </Button>
      </div>
    </div>
  );
}
