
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
  CloudLightning, Utensils, Dumbbell, Stethoscope, Scale, Users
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
    id: 'identity',
    title: "Who are you?",
    icon: User,
    fields: [
      { name: 'name', label: 'First Name', type: 'text', placeholder: 'Enter your name' },
      { name: 'age', label: 'Age', type: 'number', placeholder: 'Years' },
      { name: 'gender', label: 'Gender Identity', type: 'select', options: ['Male', 'Female', 'Non-binary', 'Fluid'] },
      { name: 'height', label: 'Height (cm/in)', type: 'text', placeholder: 'e.g. 175cm or 5\'9"' },
      { name: 'weight', label: 'Current Weight', type: 'text', placeholder: 'e.g. 70kg or 155lb' }
    ]
  },
  {
    id: 'circadian',
    title: "Sleep & Circadian Rhythm",
    icon: Moon,
    fields: [
      { name: 'sleepHours', label: 'Average sleep duration?', type: 'number', placeholder: 'Hours' },
      { name: 'sleepQuality', label: 'Sleep quality rating', type: 'select', options: ['Restless', 'Fair', 'Good', 'Deep'] },
      { name: 'bedtimeRoutine', label: 'Do you use screens within 1 hour of sleep?', type: 'select', options: ['Always', 'Often', 'Rarely', 'Never'] },
      { name: 'wakeTime', label: 'Typical wake up time?', type: 'text', placeholder: 'e.g. 7:00 AM' }
    ]
  },
  {
    id: 'resilience',
    title: "Stress & Emotional Resilience",
    icon: CloudLightning,
    fields: [
      { name: 'stressLevel', label: 'Current stress level (1-10)?', type: 'number', placeholder: '1 (Calm) to 10 (Overwhelmed)' },
      { name: 'stressTriggers', label: 'What triggers your stress most?', type: 'textarea', placeholder: 'Work, relationships, health, finances...' },
      { name: 'copingMechanisms', label: 'How do you currently handle stress?', type: 'textarea', placeholder: 'Meditation, exercise, social, or perhaps unhealthy habits?' }
    ]
  },
  {
    id: 'metabolic',
    title: "Nutrition & Metabolic Health",
    icon: Utensils,
    fields: [
      { name: 'dietType', label: 'Dietary pattern', type: 'select', options: ['Standard', 'Vegan', 'Paleo', 'Keto', 'Mediterranean'] },
      { name: 'sugarIntake', label: 'Daily processed sugar intake?', type: 'select', options: ['High', 'Moderate', 'Low', 'None'] },
      { name: 'waterIntake', label: 'Daily water intake (liters)?', type: 'number', placeholder: 'e.g. 2' },
      { name: 'alcoholCaffeine', label: 'Caffeine or Alcohol habits?', type: 'textarea', placeholder: 'Cups/drinks per day...' }
    ]
  },
  {
    id: 'movement',
    title: "Movement & Fitness",
    icon: Dumbbell,
    fields: [
      { name: 'exerciseFrequency', label: 'Exercise frequency per week', type: 'select', options: ['0', '1-2', '3-4', '5+'] },
      { name: 'exerciseIntensity', label: 'Typical intensity', type: 'select', options: ['Low', 'Moderate', 'High', 'Extreme'] },
      { name: 'sedentaryTime', label: 'Hours spent sitting per day?', type: 'number', placeholder: 'Hours' },
      { name: 'fitnessGoals', label: 'Primary physical goal?', type: 'textarea', placeholder: 'Strength, mobility, weight loss, endurance...' }
    ]
  },
  {
    id: 'social',
    title: "Social & Purpose",
    icon: Users,
    fields: [
      { name: 'socialSupport', label: 'Do you have a strong support system?', type: 'select', options: ['Yes', 'Somewhat', 'No'] },
      { name: 'workLifeBalance', label: 'Work-life balance rating', type: 'select', options: ['Poor', 'Fair', 'Good', 'Ideal'] },
      { name: 'senseOfPurpose', label: 'Do you feel a sense of purpose daily?', type: 'select', options: ['Strong', 'Moderate', 'Weak', 'Searching'] }
    ]
  },
  {
    id: 'clinical',
    title: "Medical History",
    icon: Stethoscope,
    fields: [
      { name: 'medicalConditions', label: 'Persistent medical conditions?', type: 'textarea', placeholder: 'e.g. Asthma, Hypertension, Eczema...' },
      { name: 'medications', label: 'Current medications/supplements?', type: 'textarea', placeholder: 'List everything with dosages if known' },
      { name: 'allergies', label: 'Any allergies?', type: 'textarea', placeholder: 'Food, environmental, medication...' }
    ]
  }
];

export default function Home() {
  const { profile, chatHistory, addChatMessage, updateProfile, loading: profileLoading, clearChat } = useHealthProfile();
  const { toast } = useToast();
  
  const [appStep, setAppStep] = useState<'welcome' | 'onboarding' | 'dashboard'>('welcome');
  const [onboardingSubStep, setOnboardingSubStep] = useState(0);
  const [formData, setFormData] = useState<any>({});
  const [isFinishingOnboarding, setIsFinishingOnboarding] = useState(false);

  const [chatInput, setChatInput] = useState('');
  const [isChatProcessing, setIsChatProcessing] = useState(false);
  const [detectedLang, setDetectedLang] = useState('en');
  const scrollRef = useRef<HTMLDivElement>(null);

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceOption, setVoiceOption] = useState<'male' | 'female'>('female');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [kaiVoiceResponse, setKaiVoiceResponse] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (!profileLoading && profile.onboardingCompleted) {
      setAppStep('dashboard');
    }
  }, [profileLoading, profile.onboardingCompleted]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [chatHistory, isChatProcessing]);

  const handleOnboardingChange = (name: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const nextOnboardingStep = async () => {
    if (onboardingSubStep < ONBOARDING_STEPS.length - 1) {
      setOnboardingSubStep(onboardingSubStep + 1);
    } else {
      setIsFinishingOnboarding(true);
      try {
        const assessmentString = JSON.stringify(formData, null, 2);

        await assessmentSummaryGenerator({
          assessmentResponses: assessmentString,
        });

        updateProfile({
          ...formData,
          medicalConditions: formData.medicalConditions?.split(',').map((s: string) => s.trim()) || [],
          medications: formData.medications?.split(',').map((s: string) => s.trim()) || [],
          allergies: formData.allergies?.split(',').map((s: string) => s.trim()) || [],
          healthGoals: [formData.fitnessGoals, formData.fitnessGoals].filter(Boolean),
          onboardingCompleted: true,
          sleepData: { hours: Number(formData.sleepHours), quality: formData.sleepQuality, screenTime: formData.bedtimeRoutine },
          stressData: { level: Number(formData.stressLevel), triggers: formData.stressTriggers, coping: formData.copingMechanisms },
          nutritionData: { diet: formData.dietType, water: String(formData.waterIntake), caffeine: formData.alcoholCaffeine },
          fitnessData: { frequency: formData.exerciseFrequency, intensity: formData.exerciseIntensity, sedentaryHours: Number(formData.sedentaryTime) }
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

  const handleChatSend = async () => {
    if (!chatInput.trim() || isChatProcessing) return;
    const msg = chatInput.trim();
    setChatInput('');
    setIsChatProcessing(true);
    addChatMessage('user', msg);

    try {
      await dynamicSafetyDisclaimers({ userMessage: msg });
      const chatRes = await personalizedHealthChat({
        healthProfile: profile,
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

  const startVoiceCapture = () => {
    setIsListening(true);
    setVoiceTranscript('');
    setKaiVoiceResponse('');
    setTimeout(() => { stopVoiceCapture("I've been feeling quite stressed lately and my sleep is poor. Any advice?"); }, 2000);
  };

  const stopVoiceCapture = async (text?: string) => {
    setIsListening(false);
    const spoken = text || "How am I doing?";
    setVoiceTranscript(spoken);
    
    try {
      setIsSpeaking(true);
      const result = await interactiveVoiceAgent({
        userText: spoken,
        voiceOption,
        healthProfile: JSON.stringify(profile)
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

  if (appStep === 'welcome') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-8 animate-in fade-in duration-700">
        <div className="p-6 bg-primary/10 rounded-full">
          <Sparkles className="w-16 h-16 text-primary" />
        </div>
        <div className="space-y-4 max-w-2xl">
          <h1 className="text-5xl font-bold tracking-tight text-primary">Kai: Comprehensive Health</h1>
          <p className="text-xl text-muted-foreground font-medium">
            Let's build your clinical-grade health profile. This in-depth assessment takes about 3 minutes but allows me to give you 10x more accurate guidance.
          </p>
        </div>
        <Button size="lg" onClick={() => setAppStep('onboarding')} className="h-14 px-12 rounded-2xl text-lg shadow-xl hover:scale-105 transition-all">
          Start Deep Assessment <ChevronRight className="ml-2 w-5 h-5" />
        </Button>
      </div>
    );
  }

  if (appStep === 'onboarding') {
    const currentStepData = ONBOARDING_STEPS[onboardingSubStep];
    const progress = ((onboardingSubStep + 1) / ONBOARDING_STEPS.length) * 100;

    return (
      <div className="max-w-3xl mx-auto py-12 space-y-8 animate-in slide-in-from-bottom-6">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-primary">Deep Assessment</h2>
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
              <span className="flex items-center gap-2"><Sparkles className="w-5 h-5 animate-spin" /> Analyzing Profile...</span>
            ) : onboardingSubStep === ONBOARDING_STEPS.length - 1 ? (
              <span className="flex items-center gap-2">Finalize Assessment <CheckCircle2 className="w-5 h-5" /></span>
            ) : (
              <span className="flex items-center gap-2">Next Step <ChevronRight className="w-5 h-5" /></span>
            )}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
            Welcome, {profile.name || 'Friend'} <Sparkles className="w-6 h-6" />
          </h1>
          <p className="text-muted-foreground">Your full health profile is active. Ask Kai anything.</p>
        </div>
        <div className="flex items-center gap-2">
           <div className="px-3 py-1.5 rounded-full bg-secondary/50 text-xs font-semibold flex items-center gap-2">
             <Globe className="w-3 h-3" /> {detectedLang.toUpperCase()}
           </div>
           <div className="px-3 py-1.5 rounded-full bg-green-100 text-green-700 text-xs font-semibold flex items-center gap-2">
             <ShieldAlert className="w-3 h-3" /> SECURE DATA
           </div>
        </div>
      </header>

      <Tabs defaultValue="chat" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-16 rounded-2xl bg-white/50 p-2 shadow-sm border">
          <TabsTrigger value="chat" className="rounded-xl data-[state=active]:shadow-md data-[state=active]:bg-primary data-[state=active]:text-white transition-all">
            <MessageSquare className="w-5 h-5 mr-2" /> Text Chat
          </TabsTrigger>
          <TabsTrigger value="voice" className="rounded-xl data-[state=active]:shadow-md data-[state=active]:bg-primary data-[state=active]:text-white transition-all">
            <Mic className="w-5 h-5 mr-2" /> Voice Agent
          </TabsTrigger>
        </TabsList>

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
                placeholder="Message Kai about your health..."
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
              Personalized guidance based on your bio-profile.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="voice" className="mt-6">
          <Card className="rounded-3xl border-none shadow-xl bg-white p-8 overflow-hidden min-h-[60vh] flex flex-col items-center justify-center gap-12">
            <div className="flex items-center gap-4 bg-secondary/20 p-2 rounded-2xl">
               <Button variant={voiceOption === 'female' ? "default" : "ghost"} onClick={() => setVoiceOption('female')} className="rounded-xl px-6">Female</Button>
               <Button variant={voiceOption === 'male' ? "default" : "ghost"} onClick={() => setVoiceOption('male')} className="rounded-xl px-6">Male</Button>
            </div>

            <VoiceAvatar gender={voiceOption} isSpeaking={isSpeaking} isListening={isListening} />

            <div className="flex flex-col items-center gap-4">
              <Button
                size="lg"
                variant={isListening ? "destructive" : "default"}
                onClick={isListening ? () => setIsListening(false) : startVoiceCapture}
                className={cn("w-24 h-24 rounded-full shadow-2xl hover:scale-105 transition-all border-4 border-white", isListening && "animate-pulse")}
              >
                {isListening ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
              </Button>
              <p className="text-lg font-semibold text-primary">{isListening ? "Listening..." : isSpeaking ? "Kai speaking..." : "Tap to speak"}</p>
            </div>

            <div className="w-full max-w-2xl bg-secondary/10 p-6 rounded-2xl border border-dashed border-primary/20 text-center shadow-inner">
              <p className="italic text-muted-foreground text-lg leading-relaxed">{voiceTranscript || "..."}</p>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <audio ref={audioRef} src={audioUrl || null} onEnded={() => setIsSpeaking(false)} className="hidden" />
    </div>
  );
}
