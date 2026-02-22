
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
  Brain, Activity, User, MessageSquare, Moon, 
  CloudLightning, Utensils, Dumbbell, Stethoscope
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
    id: 'sleep',
    title: "Sleep & Recovery",
    icon: Moon,
    fields: [
      { name: 'sleepHours', label: 'Average hours of sleep per night?', type: 'number', placeholder: 'Hours' },
      { name: 'sleepQuality', label: 'How would you rate your sleep quality?', type: 'select', options: ['Poor', 'Fair', 'Good', 'Excellent'] },
      { name: 'energyLevels', label: 'How are your energy levels during the day?', type: 'select', options: ['Low', 'Fluctuating', 'Steady', 'High'] }
    ]
  },
  {
    id: 'stress',
    title: "Stress & Mindset",
    icon: CloudLightning,
    fields: [
      { name: 'stressLevel', label: 'Current daily stress level (1-10)?', type: 'number', placeholder: '1 (Low) to 10 (High)' },
      { name: 'stressTriggers', label: 'What are your main stress triggers?', type: 'textarea', placeholder: 'e.g., Work, family, finances, health concerns...' },
      { name: 'moodTrend', label: 'Recent mood trend?', type: 'select', options: ['Down', 'Stressed', 'Stable', 'Positive'] }
    ]
  },
  {
    id: 'nutrition',
    title: "Nutrition & Habits",
    icon: Utensils,
    fields: [
      { name: 'dietType', label: 'Current eating pattern?', type: 'select', options: ['Standard', 'Plant-based', 'Keto/Low-carb', 'Other'] },
      { name: 'waterIntake', label: 'Daily water intake?', type: 'select', options: ['< 1L', '1-2L', '2-3L', '3L+'] },
      { name: 'habits', label: 'Any specific habits (Caffeine, Alcohol, Smoking)?', type: 'textarea', placeholder: 'Describe frequency and type...' }
    ]
  },
  {
    id: 'lifestyle',
    title: "Physical Activity",
    icon: Dumbbell,
    fields: [
      { name: 'exerciseFrequency', label: 'How often do you exercise?', type: 'select', options: ['Rarely', '1-2 days', '3-4 days', '5+ days'] },
      { name: 'exerciseType', label: 'Primary type of activity?', type: 'textarea', placeholder: 'e.g., Walking, lifting, yoga, HIIT...' },
      { name: 'sittingTime', label: 'Daily sedentary time (hours)?', type: 'number', placeholder: 'Hours sitting' }
    ]
  },
  {
    id: 'medical',
    title: "Medical Context",
    icon: Stethoscope,
    fields: [
      { name: 'medicalConditions', label: 'Any persistent medical conditions?', type: 'textarea', placeholder: 'e.g., Hypertension, Allergies, Thyroid...' },
      { name: 'medications', label: 'Current medications or supplements?', type: 'textarea', placeholder: 'List anything you take regularly' },
      { name: 'goals', label: 'What is your primary health goal right now?', type: 'textarea', placeholder: 'e.g., Reduce stress, improve sleep, lose weight...' }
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
        const assessmentString = Object.entries(formData)
          .map(([key, val]) => `${key}: ${val}`)
          .join('\n');

        await assessmentSummaryGenerator({
          assessmentResponses: assessmentString,
        });

        updateProfile({
          name: formData.name,
          age: parseInt(formData.age),
          gender: formData.gender,
          medicalConditions: formData.medicalConditions?.split(',').map((s: string) => s.trim()) || [],
          medications: formData.medications?.split(',').map((s: string) => s.trim()) || [],
          healthGoals: formData.goals?.split('\n').filter((g: string) => g.trim() !== '') || [],
          lifestyleFactors: [
            `Sleep: ${formData.sleepQuality} (${formData.sleepHours}h)`,
            `Stress: ${formData.stressLevel}/10`,
            `Diet: ${formData.dietType}`,
            `Activity: ${formData.exerciseFrequency}`
          ],
          mentalWellbeingNotes: formData.stressTriggers,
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
          healthGoals: profile.healthGoals,
          medicalConditions: profile.medicalConditions,
          lifestyleFactors: profile.lifestyleFactors,
          mentalWellbeingNotes: profile.mentalWellbeingNotes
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
    // For demo: Mock hearing something
    setTimeout(() => { stopVoiceCapture("I'm feeling a bit tired today, what do you suggest?"); }, 2000);
  };

  const stopVoiceCapture = async (text?: string) => {
    setIsListening(false);
    const spoken = text || "Check my progress.";
    setVoiceTranscript(spoken);
    
    try {
      setIsSpeaking(true);
      const result = await interactiveVoiceAgent({
        userText: spoken,
        voiceOption,
        healthProfile: `Name: ${profile.name}, Goals: ${profile.healthGoals.join(', ')}, Lifestyle: ${profile.lifestyleFactors.join(', ')}`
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
            Your personalized, secure AI health companion. Let's start with a comprehensive assessment to get to know you deeply.
          </p>
        </div>
        <Button size="lg" onClick={() => setAppStep('onboarding')} className="h-14 px-12 rounded-2xl text-lg shadow-xl hover:scale-105 transition-all">
          Begin Assessment <ChevronRight className="ml-2 w-5 h-5" />
        </Button>
      </div>
    );
  }

  // --- ONBOARDING FLOW ---
  if (appStep === 'onboarding') {
    const currentStepData = ONBOARDING_STEPS[onboardingSubStep];
    const progress = ((onboardingSubStep + 1) / ONBOARDING_STEPS.length) * 100;

    return (
      <div className="max-w-3xl mx-auto py-12 space-y-8 animate-in slide-in-from-bottom-6">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-primary">Comprehensive Assessment</h2>
          <Progress value={progress} className="h-2" />
          <p className="text-sm font-medium text-muted-foreground">Step {onboardingSubStep + 1} of {ONBOARDING_STEPS.length}</p>
        </div>
        <Card className="rounded-3xl border-none shadow-2xl overflow-hidden bg-white">
          <CardContent className="p-8 space-y-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-2xl text-primary">
                <currentStepData.icon className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-semibold">{currentStepData.title}</h3>
            </div>
            <div className="space-y-8">
              {currentStepData.fields.map(field => (
                <div key={field.name} className="space-y-3">
                  <Label className="text-base font-semibold">{field.label}</Label>
                  {field.type === 'textarea' ? (
                    <Textarea 
                      placeholder={field.placeholder}
                      className="rounded-2xl bg-secondary/20 border-none min-h-[120px] p-4 text-base focus-visible:ring-primary/20" 
                      value={formData[field.name] || ''}
                      onChange={(e) => handleOnboardingChange(field.name, e.target.value)}
                    />
                  ) : field.type === 'select' ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {field.options?.map(opt => (
                        <Button 
                          key={opt}
                          variant={formData[field.name] === opt ? "default" : "secondary"}
                          onClick={() => handleOnboardingChange(field.name, opt)}
                          className={cn(
                            "rounded-xl border-none h-12 text-sm font-medium transition-all",
                            formData[field.name] === opt ? "shadow-md scale-[1.02]" : "hover:bg-secondary/40"
                          )}
                        >
                          {opt}
                        </Button>
                      ))}
                    </div>
                  ) : (
                    <Input 
                      type={field.type} 
                      placeholder={field.placeholder}
                      className="rounded-2xl bg-secondary/20 border-none h-14 px-6 text-lg focus-visible:ring-primary/20 shadow-inner" 
                      value={formData[field.name] || ''}
                      onChange={(e) => handleOnboardingChange(field.name, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <div className="flex justify-between gap-4 px-2">
          <Button variant="ghost" className="rounded-xl h-12" disabled={onboardingSubStep === 0} onClick={() => setOnboardingSubStep(onboardingSubStep - 1)}>
            <ChevronLeft className="mr-2 w-4 h-4" /> Back
          </Button>
          <Button size="lg" onClick={nextOnboardingStep} disabled={isFinishingOnboarding} className="px-10 rounded-2xl h-14 shadow-lg hover:scale-105 active:scale-95 transition-all">
            {isFinishingOnboarding ? (
              <span className="flex items-center gap-2"><Sparkles className="w-5 h-5 animate-spin" /> Finalizing...</span>
            ) : onboardingSubStep === ONBOARDING_STEPS.length - 1 ? (
              <span className="flex items-center gap-2">Complete <CheckCircle2 className="w-5 h-5" /></span>
            ) : (
              <span className="flex items-center gap-2">Continue <ChevronRight className="w-5 h-5" /></span>
            )}
          </Button>
        </div>
      </div>
    );
  }

  // --- DASHBOARD (CHAT & VOICE) ---
  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
            Welcome back, {profile.name || 'Friend'} <Sparkles className="w-6 h-6" />
          </h1>
          <p className="text-muted-foreground">How can Kai help you with your wellbeing today?</p>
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
          <TabsTrigger value="chat" className="rounded-xl data-[state=active]:shadow-md data-[state=active]:bg-primary data-[state=active]:text-white transition-all">
            <MessageSquare className="w-5 h-5 mr-2" /> Chat Mode
          </TabsTrigger>
          <TabsTrigger value="voice" className="rounded-xl data-[state=active]:shadow-md data-[state=active]:bg-primary data-[state=active]:text-white transition-all">
            <Mic className="w-5 h-5 mr-2" /> Voice Mode
          </TabsTrigger>
        </TabsList>

        {/* CHAT TAB */}
        <TabsContent value="chat" className="mt-6 border rounded-3xl bg-white/40 shadow-xl flex flex-col h-[70vh] overflow-hidden backdrop-blur-sm">
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-8">
            <MessageList messages={chatHistory} isTyping={isChatProcessing} />
          </div>
          <div className="p-4 bg-white/80 border-t backdrop-blur-md">
            <div className="relative flex items-center gap-2 max-w-4xl mx-auto">
              <Input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
                placeholder="Ask Kai anything about your health or stress..."
                className="rounded-2xl h-14 bg-secondary/30 border-none pl-6 pr-14 shadow-inner text-base"
                disabled={isChatProcessing}
              />
              <Button 
                onClick={handleChatSend} 
                disabled={!chatInput.trim() || isChatProcessing}
                size="icon" 
                className="absolute right-2 w-10 h-10 rounded-xl bg-primary shadow-lg hover:scale-105 transition-all"
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
            <p className="text-[10px] text-center mt-3 text-muted-foreground uppercase tracking-widest font-bold opacity-50">
              Kai provides wellbeing guidance, not medical diagnosis.
            </p>
          </div>
        </TabsContent>

        {/* VOICE TAB */}
        <TabsContent value="voice" className="mt-6">
          <Card className="rounded-3xl border-none shadow-xl bg-white p-8 overflow-hidden min-h-[60vh] flex flex-col items-center justify-center gap-12">
            <div className="flex items-center gap-4 bg-secondary/20 p-2 rounded-2xl">
               <Button 
                 variant={voiceOption === 'female' ? "default" : "ghost"} 
                 onClick={() => setVoiceOption('female')}
                 className="rounded-xl px-6"
               >
                 Female Kai
               </Button>
               <Button 
                 variant={voiceOption === 'male' ? "default" : "ghost"} 
                 onClick={() => setVoiceOption('male')}
                 className="rounded-xl px-6"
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
                  "w-24 h-24 rounded-full shadow-2xl hover:scale-105 transition-all border-4 border-white",
                  isListening && "animate-pulse"
                )}
              >
                {isListening ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
              </Button>
              <p className="text-lg font-semibold text-primary">
                {isListening ? "I'm listening..." : isSpeaking ? "Kai is speaking..." : "Tap to talk with Kai"}
              </p>
            </div>

            <div className="w-full max-w-2xl bg-secondary/10 p-6 rounded-2xl border border-dashed border-primary/20 text-center shadow-inner">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 opacity-60">Transcript</p>
              <p className="italic text-muted-foreground text-lg leading-relaxed">
                {voiceTranscript || "Your words will appear here as you speak..."}
              </p>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <audio ref={audioRef} src={audioUrl || null} onEnded={() => setIsSpeaking(false)} className="hidden" />
    </div>
  );
}
