
"use client"

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Sparkles, MessageSquare, Mic, ShieldCheck, HeartPulse, Globe } from 'lucide-react';
import { useHealthProfile } from '@/hooks/use-health-profile';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const { profile } = useHealthProfile();
  const heroImage = PlaceHolderImages.find(img => img.id === 'onboarding-hero');

  return (
    <div className="space-y-16 animate-in fade-in duration-700">
      {/* Hero Section */}
      <section className="relative h-[400px] md:h-[500px] rounded-3xl overflow-hidden shadow-xl">
        {heroImage && (
          <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            fill
            className="object-cover brightness-75"
            priority
            data-ai-hint={heroImage.imageHint}
          />
        )}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-gradient-to-t from-black/60 via-transparent to-transparent text-white">
          <h1 className="font-headline text-4xl md:text-6xl font-bold mb-4 tracking-tight drop-shadow-md">
            Meet Kai, Your Health Companion
          </h1>
          <p className="text-lg md:text-xl max-w-2xl mb-8 opacity-90 drop-shadow-sm font-medium">
            Personalized, multilingual, and secure health guidance powered by empathetic AI.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href={profile.onboardingCompleted ? "/chat" : "/onboarding"}>
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-semibold text-lg px-8 py-6 rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-lg">
                {profile.onboardingCompleted ? "Continue Your Journey" : "Start Your Assessment"}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <FeatureCard 
          icon={MessageSquare}
          title="Personalized Chat"
          description="Context-aware guidance based on your unique health profile and assessment results."
        />
        <FeatureCard 
          icon={Mic}
          title="Interactive Voice"
          description="Speak naturally with Kai. Choose between male or female voices for a more personal touch."
        />
        <FeatureCard 
          icon={Globe}
          title="Multilingual Support"
          description="Health is universal. Kai understands and responds in multiple languages fluently."
        />
        <FeatureCard 
          icon={ShieldCheck}
          title="Dynamic Safety"
          description="Intelligent disclaimers and emergency detection to ensure responsible and safe interactions."
        />
        <FeatureCard 
          icon={HeartPulse}
          title="Comprehensive Health"
          description="Covers physical health, mental wellbeing, and lifestyle factors for a holistic view."
        />
        <FeatureCard 
          icon={Sparkles}
          title="Gamified Experience"
          description="Enjoy a beautifully designed, engaging assessment process that doesn't feel like a chore."
        />
      </section>

      {/* Trust & Privacy */}
      <section className="bg-secondary/30 rounded-3xl p-8 md:p-12 text-center max-w-4xl mx-auto border border-primary/10">
        <h2 className="text-3xl font-headline font-bold text-primary mb-4">Secure & Private</h2>
        <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
          Your health data is sensitive. Kai uses secure, persistent storage to ensure your profile stays private while enabling deep personalization for better health outcomes.
        </p>
        <div className="flex items-center justify-center gap-2 text-primary font-semibold">
          <ShieldCheck className="w-6 h-6" />
          <span>Encrypted Data Storage</span>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <Card className="border-none shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-white">
      <CardHeader className="flex flex-row items-center gap-4">
        <div className="p-3 bg-primary/10 rounded-2xl text-primary">
          <Icon className="w-6 h-6" />
        </div>
        <CardTitle className="font-headline text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground leading-relaxed">{description}</p>
      </CardContent>
    </Card>
  );
}
