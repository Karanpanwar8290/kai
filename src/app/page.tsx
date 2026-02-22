
"use client"

import { useState, useRef, useEffect } from 'react';
import { useHealthProfile } from '@/hooks/use-health-profile';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageList } from '@/components/chat/MessageList';
import { VoiceAvatar } from '@/components/voice/VoiceAvatar';
import { 
  Sparkles, Send, Mic, MicOff, Globe, ShieldAlert, 
  ChevronRight, ChevronLeft, CheckCircle2, Heart, 
  Brain, Activity, User, MessageSquare 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

// AI Flows
import { assessmentSummaryGenerator } from '@/ai/flows/assessment-summary-generator';
import { personalizedHealthChat } from '@/ai/flows/personalized-health-chat-flow';
import { dynamicSafetyDisclaimers } from '@/ai/flows/dynamic-safety-disclaimers-flow';
import { multilingualCommunication } from '@/ai/flows/multilingual-communication-flow';
import { interactiveVoiceAgent } from '@/ai/flows/interactive-voice-agent-flow';

const ONBOARDING_STEPS = [
  {
    id: 'basic',
    title: "The Basics",
    icon: User,
    fields: [
      { name: 'name', label: 'What should I call you?', type: 'text', placeholder: 'Enter your name' },
      { name: 'age', label: 'How old are you?', type: 'number', placeholder: 'Years' },
      { name: 'gender', label: 'Gender identity', type: 'select', options: ['Male', 'Female', 'Non-binary'] }
    ]
  },
  {
    id: 'health',
    title: "Health Status",
    icon: Activity,
    fields: [
      { name: 'medicalConditions', label: 'Medical conditions?', type: 'textarea', placeholder: 'e.g., Hypertension, Asthma...' },
      { name: 'goals', label: 'What are your goals?', type: 'textarea', placeholder: 'e.g., Improve sleep, manage stress...' }
    ]
  }
];

export default function Home() {
  const { profile, chatHistory, addChatMessage, updateProfile, loading: profileLoading, clearChat } = useHealthProfile();
  const { toast } = useToast();
  
  // App State
  const [appStep, setAppStep] = useState<'welcome' | 'onboarding' | 'dashboard'>('welcome');
  const [onboardingSubStep, setOnboardingSubStep] = useState(0);
  const [formData, setFormData] = useState<any>({});
  const [isFinishingOnboarding, setIsFinishingOnboarding] = useState(false);

  // Chat State
  const [chatInput, setChatInput] = useState('');
  const [isChatProcessing, setIsChatProcessing] = useState(false);
  const [detectedLang, setDetectedLang] = useState('en');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Voice State
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceOption, setVoiceOption] = useState<'male' | 'female'>('female');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [kaiVoiceResponse, setKaiVoiceResponse] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Initialize view based on profile
  useEffect(() => {
    if (!profileLoading) {
      if (profile.onboardingCompleted) {
        setAppStep('dashboard');
      }
    }
  }, [profileLoading, profile.onboardingCompleted]);

  // Scroll chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [chatHistory, isChatProcessing]);

  // Handle Onboarding inputs
  const handleOnboardingChange = (name: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const nextOnboardingStep = async () => {
    if (onboardingSubStep < ONBOARDING_STEPS.length - 1) {
      setOnboardingSubStep(onboardingSubStep + 1);
    } else {
      setIsFinishingOnboarding(true);
      try {
        await assessmentSummaryGenerator({
          assessmentResponses: JSON.stringify(formData),
        });
        updateProfile({
          name: formData.name,
          age: parseInt(formData.age),
          gender: formData.gender,
          healthGoals: formData.goals?.split('\n').filter((g: string) => g.trim() !== ''),
          onboardingCompleted: true
        });
        setAppStep('dashboard');
      } catch (e) {
        updateProfile({ onboardingCompleted: true });
        setAppStep('dashboard');
      } finally {
        setIsFinishingOnboarding(false);
      }
    }
  };

  // Chat Logic
  const handleChatSend = async () => {
    if (!chatInput.trim() || isChatProcessing) return;
    const msg = chatInput.trim();
    setChatInput('');
    setIsChatProcessing(true);
    addChatMessage('user', msg);

    try {
      await dynamicSafetyDisclaimers({ userMessage: msg });
      const chatRes = await personalizedHealthChat({
        healthProfile: {
          name: profile.name,
          age: profile.age,
          healthGoals: profile.healthGoals
        },
        chatHistory: chatHistory.map(m => ({ role: m.role, message: m.message })),
        currentMessage: msg
      });
      const finalRes = await multilingualCommunication({
        text: chatRes.response,
        languageHint: detectedLang
      });
      addChatMessage('model', finalRes.response);
      setDetectedLang(finalRes.detectedLanguage);
    } catch (error) {
      addChatMessage('model', "I'm having trouble connecting. Let's try again.");
    } finally {
      setIsChatProcessing(false);
    }
  };

  // Voice Logic
  const startVoiceCapture = () => {
    setIsListening(true);
    setVoiceTranscript('');
    setKaiVoiceResponse('');
    setTimeout(() => { stopVoiceCapture("How can I improve my focus?"); }, 2000);
  };

  const stopVoiceCapture = async (text?: string) => {
    setIsListening(false);
    const spoken = text || "Check my health goals.";
    setVoiceTranscript(spoken);
    
    try {
      setIsSpeaking(true);
      const result = await interactiveVoiceAgent({
        userText: spoken,
        voiceOption,
        healthProfile: `Name: ${profile.name}, Goals: ${profile.healthGoals.join(', ')}`
      });
      setKaiVoiceResponse(result.textResponse);
      setAudioUrl(result.spokenResponse);
    } catch (e) {
      toast({ title: "Voice Error", variant: "destructive" });
      setIsSpeaking(false);
    }
  };

  useEffect(() => {
    if (audioUrl && audioRef.current) {
      audioRef.current.play();
      setIsSpeaking(true);
    }
  }, [audioUrl]);

  if (profileLoading) return (
    <div className="flex items-center justify-center h-screen bg-background">
      <Sparkles className="w-12 h-12 text-primary animate-spin" />
    </div>
  );

  // --- WELCOME SCREEN ---
  if (appStep === 'welcome') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-8 animate-in fade-in duration-700">
        <div className="p-6 bg-primary/10 rounded-full">
          <Sparkles className="w-16 h-16 text-primary" />
        </div>
        <div className="space-y-4 max-w-2xl">
          <h1 className="text-5xl font-bold tracking-tight text-primary">Hi, I'm Kai</h1>
          <p className="text-xl text-muted-foreground font-medium">
            Your personalized, secure AI health companion. Let's start with a quick assessment to get to know you.
          </p>
        </div>
        <Button size="lg" onClick={() => setAppStep('onboarding')} className="h-14 px-12 rounded-2xl text-lg shadow-xl hover:scale-105 transition-all">
          Get Started <ChevronRight className="ml-2 w-5 h-5" />
        </Button>
      </div>
    );
  }

  // --- ONBOARDING FLOW ---
  if (appStep === 'onboarding') {
    const currentStepData = ONBOARDING_STEPS[onboardingSubStep];
    const progress = ((onboardingSubStep + 1) / ONBOARDING_STEPS.length) * 100;

    return (
      <div className="max-w-2xl mx-auto py-12 space-y-8 animate-in slide-in-from-bottom-6">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-primary">Assessment</h2>
          <Progress value={progress} className="h-2" />
        </div>
        <Card className="rounded-3xl border-none shadow-2xl overflow-hidden bg-white">
          <CardContent className="p-8 space-y-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-2xl text-primary">
                <currentStepData.icon className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-semibold">{currentStepData.title}</h3>
            </div>
            <div className="space-y-6">
              {currentStepData.fields.map(field => (
                <div key={field.name} className="space-y-2">
                  <Label className="text-base">{field.label}</Label>
                  {field.type === 'textarea' ? (
                    <Textarea 
                      className="rounded-2xl bg-secondary/20 border-none min-h-[100px]" 
                      onChange={(e) => handleOnboardingChange(field.name, e.target.value)}
                    />
                  ) : field.type === 'select' ? (
                    <div className="grid grid-cols-3 gap-2">
                      {field.options?.map(opt => (
                        <Button 
                          key={opt}
                          variant={formData[field.name] === opt ? "default" : "secondary"}
                          onClick={() => handleOnboardingChange(field.name, opt)}
                          className="rounded-xl border-none"
                        >
                          {opt}
                        </Button>
                      ))}
                    </div>
                  ) : (
                    <Input 
                      type={field.type} 
                      className="rounded-2xl bg-secondary/20 border-none h-12" 
                      onChange={(e) => handleOnboardingChange(field.name, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <div className="flex justify-between gap-4">
          <Button variant="ghost" disabled={onboardingSubStep === 0} onClick={() => setOnboardingSubStep(onboardingSubStep - 1)}>
            <ChevronLeft className="mr-2 w-4 h-4" /> Back
          </Button>
          <Button size="lg" onClick={nextOnboardingStep} disabled={isFinishingOnboarding} className="px-8 rounded-2xl">
            {isFinishingOnboarding ? "Finishing..." : onboardingSubStep === ONBOARDING_STEPS.length - 1 ? "Complete" : "Continue"}
          </Button>
        </div>
      </div>
    );
  }

  // --- DASHBOARD (CHAT & VOICE) ---
  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
            Welcome back, {profile.name || 'Friend'} <Sparkles className="w-6 h-6" />
          </h1>
          <p className="text-muted-foreground">How can Kai help you today?</p>
        </div>
        <div className="flex items-center gap-2">
           <div className="px-3 py-1.5 rounded-full bg-secondary/50 text-xs font-semibold flex items-center gap-2">
             <Globe className="w-3 h-3" /> {detectedLang.toUpperCase()}
           </div>
           <div className="px-3 py-1.5 rounded-full bg-green-100 text-green-700 text-xs font-semibold flex items-center gap-2">
             <ShieldAlert className="w-3 h-3" /> SECURE
           </div>
        </div>
      </header>

      <Tabs defaultValue="chat" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-16 rounded-2xl bg-white/50 p-2 shadow-sm border">
          <TabsTrigger value="chat" className="rounded-xl data-[state=active]:shadow-md data-[state=active]:bg-primary data-[state=active]:text-white">
            <MessageSquare className="w-5 h-5 mr-2" /> Chat Mode
          </TabsTrigger>
          <TabsTrigger value="voice" className="rounded-xl data-[state=active]:shadow-md data-[state=active]:bg-primary data-[state=active]:text-white">
            <Mic className="w-5 h-5 mr-2" /> Voice Mode
          </TabsTrigger>
        </TabsList>

        {/* CHAT TAB */}
        <TabsContent value="chat" className="mt-6 border rounded-3xl bg-white/40 shadow-xl flex flex-col h-[70vh] overflow-hidden">
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-8">
            <MessageList messages={chatHistory} isTyping={isChatProcessing} />
          </div>
          <div className="p-4 bg-white/80 border-t backdrop-blur-sm">
            <div className="relative flex items-center gap-2 max-w-4xl mx-auto">
              <Input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
                placeholder="Ask Kai anything..."
                className="rounded-2xl h-14 bg-secondary/30 border-none pl-6 pr-14 shadow-inner"
                disabled={isChatProcessing}
              />
              <Button 
                onClick={handleChatSend} 
                disabled={!chatInput.trim() || isChatProcessing}
                size="icon" 
                className="absolute right-2 w-10 h-10 rounded-xl"
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* VOICE TAB */}
        <TabsContent value="voice" className="mt-6">
          <Card className="rounded-3xl border-none shadow-xl bg-white p-8 overflow-hidden min-h-[60vh] flex flex-col items-center justify-center gap-12">
            <div className="flex items-center gap-4 bg-secondary/20 p-2 rounded-2xl">
               <Button 
                 variant={voiceOption === 'female' ? "default" : "ghost"} 
                 onClick={() => setVoiceOption('female')}
                 className="rounded-xl"
               >
                 Female Kai
               </Button>
               <Button 
                 variant={voiceOption === 'male' ? "default" : "ghost"} 
                 onClick={() => setVoiceOption('male')}
                 className="rounded-xl"
               >
                 Male Kai
               </Button>
            </div>

            <VoiceAvatar gender={voiceOption} isSpeaking={isSpeaking} isListening={isListening} />

            <div className="flex flex-col items-center gap-4">
              <Button
                size="lg"
                variant={isListening ? "destructive" : "default"}
                onClick={isListening ? () => setIsListening(false) : startVoiceCapture}
                className={cn(
                  "w-24 h-24 rounded-full shadow-2xl hover:scale-105 transition-all",
                  isListening && "animate-pulse"
                )}
              >
                {isListening ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
              </Button>
              <p className="text-lg font-semibold text-primary">
                {isListening ? "I'm listening..." : isSpeaking ? "Kai is speaking..." : "Tap to talk"}
              </p>
            </div>

            <div className="w-full max-w-2xl bg-secondary/10 p-6 rounded-2xl border border-dashed text-center">
              <p className="text-sm font-medium opacity-60 uppercase mb-2">Transcript</p>
              <p className="italic text-muted-foreground">{voiceTranscript || "Your words will appear here..."}</p>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <audio ref={audioRef} src={audioUrl || null} onEnded={() => setIsSpeaking(false)} className="hidden" />
    </div>
  );
}
