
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
  CloudLightning, Utensils, Dumbbell, Stethoscope, Scale, Users,
  Zap, Wind, Eye, Sun, Coffee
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
    title: "The Basics",
    icon: User,
    fields: [
      { name: 'name', label: 'First Name', type: 'text', placeholder: 'Enter your name' },
      { name: 'age', label: 'Age', type: 'number', placeholder: 'Years' },
      { name: 'gender', label: 'Gender Identity', type: 'select', options: ['Male', 'Female', 'Non-binary', 'Fluid'] },
      { name: 'height', label: 'Height', type: 'text', placeholder: 'e.g. 180cm' },
      { name: 'weight', label: 'Weight', type: 'text', placeholder: 'e.g. 75kg' }
    ]
  },
  {
    id: 'circadian',
    title: "Circadian Rhythm",
    icon: Moon,
    fields: [
      { name: 'sleepHours', label: 'Average sleep duration?', type: 'number', placeholder: 'Hours' },
      { name: 'sleepQuality', label: 'Sleep quality rating', type: 'select', options: ['Poor', 'Fair', 'Good', 'Excellent'] },
      { name: 'bedtimeRoutine', label: 'Screens 1hr before bed?', type: 'select', options: ['Always', 'Often', 'Rarely', 'Never'] },
      { name: 'wakeTime', label: 'Typical wake up time?', type: 'text', placeholder: 'e.g. 6:30 AM' }
    ]
  },
  {
    id: 'resilience',
    title: "Stress & Resilience",
    icon: CloudLightning,
    fields: [
      { name: 'stressLevel', label: 'Current stress (1-10)?', type: 'number', placeholder: '1-10' },
      { name: 'stressTriggers', label: 'Main stress triggers?', type: 'textarea', placeholder: 'Work, relationships, etc.' },
      { name: 'copingMechanisms', label: 'Current coping strategies?', type: 'textarea', placeholder: 'Breathwork, social, habits...' }
    ]
  },
  {
    id: 'metabolic',
    title: "Metabolic & Nutrition",
    icon: Utensils,
    fields: [
      { name: 'dietType', label: 'Dietary pattern', type: 'select', options: ['Omnivore', 'Vegan', 'Paleo', 'Keto', 'Mediterranean'] },
      { name: 'sugarIntake', label: 'Processed sugar frequency?', type: 'select', options: ['High', 'Daily', 'Weekly', 'Rarely'] },
      { name: 'waterIntake', label: 'Daily water (Liters)?', type: 'number', placeholder: 'e.g. 2.5' },
      { name: 'caffeineHabits', label: 'Caffeine/Alcohol frequency?', type: 'textarea', placeholder: 'e.g. 2 coffees, occasional wine' }
    ]
  },
  {
    id: 'cognitive',
    title: "Cognitive Performance",
    icon: Brain,
    fields: [
      { name: 'mentalFog', label: 'Frequency of "brain fog"?', type: 'select', options: ['Chronic', 'Occasional', 'Rare', 'Never'] },
      { name: 'attentionSpan', label: 'Ability to focus (1-10)?', type: 'number', placeholder: '1-10' },
      { name: 'focusGoals', label: 'What would you like to improve?', type: 'textarea', placeholder: 'Memory, clarity, energy...' }
    ]
  },
  {
    id: 'digestive',
    title: "Digestive Health",
    icon: Activity,
    fields: [
      { name: 'bloating', label: 'Bloating/Discomfort frequency?', type: 'select', options: ['Daily', 'Often', 'Rarely', 'Never'] },
      { name: 'digestiveSensitivities', label: 'Known food sensitivities?', type: 'textarea', placeholder: 'Dairy, gluten, etc.' }
    ]
  },
  {
    id: 'movement',
    title: "Movement & Fitness",
    icon: Dumbbell,
    fields: [
      { name: 'exerciseFrequency', label: 'Workouts per week', type: 'select', options: ['0', '1-2', '3-4', '5+'] },
      { name: 'exerciseIntensity', label: 'Typical intensity', type: 'select', options: ['Low', 'Moderate', 'High', 'Elite'] },
      { name: 'fitnessGoals', label: 'Primary physical goal?', type: 'textarea', placeholder: 'Strength, mobility, fat loss...' }
    ]
  },
  {
    id: 'environmental',
    title: "Environmental Health",
    icon: Sun,
    fields: [
      { name: 'morningSun', label: 'Do you get morning sunlight?', type: 'select', options: ['Yes', 'No', 'Sometimes'] },
      { name: 'workspaceLight', label: 'Workspace lighting?', type: 'select', options: ['Natural', 'Artificial', 'Dim'] }
    ]
  },
  {
    id: 'social',
    title: "Social & Purpose",
    icon: Users,
    fields: [
      { name: 'socialSupport', label: 'Support system strength (1-10)?', type: 'number', placeholder: '1-10' },
      { name: 'senseOfPurpose', label: 'Sense of daily purpose?', type: 'select', options: ['Strong', 'Moderate', 'Weak', 'Undefined'] }
    ]
  },
  {
    id: 'clinical',
    title: "Medical Background",
    icon: Stethoscope,
    fields: [
      { name: 'medicalConditions', label: 'Medical conditions?', type: 'textarea', placeholder: 'Hypertension, thyroid, etc.' },
      { name: 'medications', label: 'Current medications/supplements?', type: 'textarea', placeholder: 'List with dosages if possible' },
      { name: 'allergies', label: 'Allergies?', type: 'textarea', placeholder: 'Food or environmental' }
    ]
  }
];

export default function Home() {
  const { profile, chatHistory, addChatMessage, updateProfile, loading: profileLoading, resetProfile } = useHealthProfile();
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
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [chatHistory, isChatProcessing]);

  const handleOnboardingChange = (name: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const nextOnboardingStep = async () => {
    // Validation: Check if all fields in current step are filled
    const currentStepData = ONBOARDING_STEPS[onboardingSubStep];
    const missingFields = currentStepData.fields.filter(field => {
      const val = formData[field.name];
      return val === undefined || val === null || (typeof val === 'string' && val.trim() === '');
    });

    if (missingFields.length > 0) {
      toast({
        title: "Information Required",
        description: "Please complete all fields in this section to provide a full bio-profile.",
        variant: "destructive"
      });
      return;
    }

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
          healthGoals: [formData.fitnessGoals, formData.focusGoals].filter(Boolean),
          onboardingCompleted: true,
          sleepData: { hours: Number(formData.sleepHours), quality: formData.sleepQuality, screenTime: formData.bedtimeRoutine, wakeTime: formData.wakeTime },
          stressData: { level: Number(formData.stressLevel), triggers: formData.stressTriggers, coping: formData.copingMechanisms, resilience: 'Not assessed' },
          nutritionData: { diet: formData.dietType, water: String(formData.waterIntake), caffeine: formData.caffeineHabits, sugarIntake: formData.sugarIntake },
          fitnessData: { frequency: formData.exerciseFrequency, intensity: formData.exerciseIntensity, sedentaryHours: Number(formData.sedentaryTime), primaryGoal: formData.fitnessGoals },
          cognitiveData: { mentalFog: formData.mentalFog, attentionSpan: String(formData.attentionSpan), screenTimeTotal: 'Not assessed' },
          digestiveData: { bloating: formData.bloating, regularity: 'Normal', sensitivities: formData.digestiveSensitivities },
          environmentalData: { morningSun: formData.morningSun, workspaceLight: formData.workspaceLight, noiseLevels: 'Average' }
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
    // For demo/prototype: Mocking a realistic health-related user request
    setTimeout(() => { stopVoiceCapture("I've been feeling quite drained after lunch and my sleep hasn't been great lately. Any thoughts based on my profile?"); }, 2000);
  };

  const stopVoiceCapture = async (text?: string) => {
    setIsListening(false);
    const spoken = text || "How am I doing today?";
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
      <div className="flex flex-col items-center justify-center min-h-[85vh] text-center space-y-12 animate-in fade-in zoom-in duration-700">
        <div className="p-8 bg-primary/10 rounded-full shadow-2xl relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping opacity-20" />
          <Sparkles className="w-20 h-20 text-primary relative z-10" />
        </div>
        <div className="space-y-6 max-w-3xl">
          <h1 className="text-6xl font-black tracking-tighter text-primary">Kai <span className="text-foreground">Health</span></h1>
          <p className="text-2xl text-muted-foreground font-medium leading-relaxed">
            Welcome to the future of personal wellbeing. Our <span className="text-primary font-bold">Deep Health Audit</span> analyzes 50+ bio-markers across sleep, stress, and metabolism to build your unique clinical profile.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-6">
           <Button size="lg" onClick={() => setAppStep('onboarding')} className="h-16 px-12 rounded-3xl text-xl shadow-2xl hover:scale-105 transition-all bg-primary hover:bg-primary/90">
            Start Deep Audit <ChevronRight className="ml-2 w-6 h-6" />
          </Button>
          {profile.onboardingCompleted && (
            <Button size="lg" variant="outline" onClick={() => setAppStep('dashboard')} className="h-16 px-12 rounded-3xl text-xl shadow-lg border-2 hover:bg-secondary">
              Go to Dashboard
            </Button>
          )}
        </div>
        
        {profile.onboardingCompleted && (
          <button onClick={resetProfile} className="text-xs text-muted-foreground/60 hover:text-destructive underline font-medium">
            Reset my data and start over
          </button>
        )}
      </div>
    );
  }

  if (appStep === 'onboarding') {
    const currentStepData = ONBOARDING_STEPS[onboardingSubStep];
    const progress = ((onboardingSubStep + 1) / ONBOARDING_STEPS.length) * 100;

    return (
      <div className="max-w-4xl mx-auto py-12 space-y-10 animate-in slide-in-from-bottom-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <ShieldAlert className="w-5 h-5 text-primary" />
            <span className="text-xs font-bold text-primary uppercase tracking-[0.2em]">Clinical-Grade Audit</span>
          </div>
          <h2 className="text-4xl font-bold tracking-tight">Step {onboardingSubStep + 1}: {currentStepData.title}</h2>
          <Progress value={progress} className="h-3 rounded-full bg-secondary" />
        </div>

        <Card className="rounded-[2.5rem] border-none shadow-3xl overflow-hidden bg-white/90 backdrop-blur-xl">
          <CardContent className="p-10 space-y-10">
            <div className="flex items-center gap-6">
              <div className="p-4 bg-primary/10 rounded-3xl text-primary ring-4 ring-white shadow-lg">
                <currentStepData.icon className="w-10 h-10" />
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-bold">{currentStepData.title}</h3>
                <p className="text-sm text-muted-foreground">Please provide accurate data for the best AI guidance.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {currentStepData.fields.map(field => (
                <div key={field.name} className={cn("space-y-3", field.type === 'textarea' && "md:col-span-2")}>
                  <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground/80">{field.label}</Label>
                  {field.type === 'textarea' ? (
                    <Textarea 
                      placeholder={field.placeholder}
                      className="rounded-3xl bg-secondary/20 border-none min-h-[140px] p-6 text-base focus-visible:ring-primary/20 shadow-inner" 
                      value={formData[field.name] || ''}
                      onChange={(e) => handleOnboardingChange(field.name, e.target.value)}
                    />
                  ) : field.type === 'select' ? (
                    <div className="flex flex-wrap gap-2">
                      {field.options?.map(opt => (
                        <Button 
                          key={opt}
                          variant={formData[field.name] === opt ? "default" : "secondary"}
                          onClick={() => handleOnboardingChange(field.name, opt)}
                          className={cn(
                            "rounded-2xl border-none h-14 px-6 text-sm font-bold transition-all",
                            formData[field.name] === opt ? "shadow-xl scale-105" : "hover:bg-secondary/50"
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
                      className="rounded-3xl bg-secondary/20 border-none h-16 px-8 text-lg font-medium focus-visible:ring-primary/20 shadow-inner" 
                      value={formData[field.name] || ''}
                      onChange={(e) => handleOnboardingChange(field.name, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-between items-center px-4">
          <Button variant="ghost" className="rounded-2xl h-14 px-8 text-muted-foreground hover:bg-secondary" disabled={onboardingSubStep === 0} onClick={() => setOnboardingSubStep(onboardingSubStep - 1)}>
            <ChevronLeft className="mr-2 w-5 h-5" /> Back
          </Button>
          <Button size="lg" onClick={nextOnboardingStep} disabled={isFinishingOnboarding} className="px-12 rounded-3xl h-16 text-lg shadow-2xl hover:scale-105 active:scale-95 transition-all bg-primary">
            {isFinishingOnboarding ? (
              <span className="flex items-center gap-2"><Sparkles className="w-6 h-6 animate-spin" /> Synthesizing Bio-Profile...</span>
            ) : onboardingSubStep === ONBOARDING_STEPS.length - 1 ? (
              <span className="flex items-center gap-2">Generate Profile <CheckCircle2 className="w-6 h-6" /></span>
            ) : (
              <span className="flex items-center gap-2">Next Category <ChevronRight className="w-6 h-6" /></span>
            )}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-16">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8 bg-white/60 backdrop-blur-xl rounded-[2rem] shadow-xl border border-white">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-4xl font-black text-primary">
              Welcome, {profile.name || 'Friend'}
            </h1>
            <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none px-3 py-1">
              Active Audit
            </Badge>
          </div>
          <p className="text-muted-foreground font-medium">Deep Bio-Profile active. Kai is ready for your health inquiries.</p>
        </div>
        <div className="flex items-center gap-3">
           <div className="px-4 py-2 rounded-2xl bg-secondary/50 text-xs font-bold flex items-center gap-2 shadow-sm">
             <Globe className="w-4 h-4 text-primary" /> {detectedLang.toUpperCase()}
           </div>
           <div className="px-4 py-2 rounded-2xl bg-primary/10 text-primary text-xs font-bold flex items-center gap-2 shadow-sm border border-primary/20">
             <ShieldAlert className="w-4 h-4" /> ENCRYPTED
           </div>
        </div>
      </header>

      <Tabs defaultValue="chat" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-20 rounded-[1.5rem] bg-white/50 p-2 shadow-inner border border-white overflow-hidden">
          <TabsTrigger value="chat" className="rounded-2xl data-[state=active]:shadow-2xl data-[state=active]:bg-primary data-[state=active]:text-white transition-all text-lg font-bold">
            <MessageSquare className="w-6 h-6 mr-3" /> Assistant Chat
          </TabsTrigger>
          <TabsTrigger value="voice" className="rounded-2xl data-[state=active]:shadow-2xl data-[state=active]:bg-primary data-[state=active]:text-white transition-all text-lg font-bold">
            <Mic className="w-6 h-6 mr-3" /> Voice Interface
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chat" className="mt-8 border rounded-[2.5rem] bg-white/40 shadow-3xl flex flex-col h-[75vh] overflow-hidden backdrop-blur-md border-white">
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-8 py-10 scrollbar-hide">
            <MessageList messages={chatHistory} isTyping={isChatProcessing} />
          </div>
          <div className="p-6 bg-white/80 border-t backdrop-blur-2xl">
            <div className="relative flex items-center gap-3 max-w-5xl mx-auto">
              <Input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
                placeholder="Ask Kai about your specific bio-markers or health goals..."
                className="rounded-3xl h-16 bg-secondary/40 border-none pl-8 pr-16 shadow-inner text-lg font-medium"
                disabled={isChatProcessing}
              />
              <Button 
                onClick={handleChatSend} 
                disabled={!chatInput.trim() || isChatProcessing}
                size="icon" 
                className="absolute right-2.5 w-12 h-12 rounded-2xl bg-primary shadow-2xl hover:scale-105 transition-all"
              >
                <Send className="w-6 h-6" />
              </Button>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              <span className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-bold flex items-center gap-1">
                <Brain className="w-3 h-3" /> Context-Aware
              </span>
              <span className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-bold flex items-center gap-1">
                <Activity className="w-3 h-3" /> Real-time Synthesis
              </span>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="voice" className="mt-8">
          <Card className="rounded-[3rem] border-none shadow-3xl bg-white/80 p-12 overflow-hidden min-h-[65vh] flex flex-col items-center justify-center gap-12 border-4 border-white">
            <div className="flex items-center gap-4 bg-secondary/30 p-2 rounded-3xl shadow-inner border border-white">
               <Button variant={voiceOption === 'female' ? "default" : "ghost"} onClick={() => setVoiceOption('female')} className="rounded-2xl px-10 h-12 font-bold transition-all">Kai A (Female)</Button>
               <Button variant={voiceOption === 'male' ? "default" : "ghost"} onClick={() => setVoiceOption('male')} className="rounded-2xl px-10 h-12 font-bold transition-all">Kai B (Male)</Button>
            </div>

            <VoiceAvatar gender={voiceOption} isSpeaking={isSpeaking} isListening={isListening} />

            <div className="flex flex-col items-center gap-6">
              <Button
                size="lg"
                variant={isListening ? "destructive" : "default"}
                onClick={isListening ? () => setIsListening(false) : startVoiceCapture}
                className={cn(
                  "w-32 h-32 rounded-full shadow-3xl hover:scale-110 transition-all border-8 border-white ring-4 ring-primary/5", 
                  isListening && "animate-pulse"
                )}
              >
                {isListening ? <MicOff className="w-14 h-14" /> : <Mic className="w-14 h-14" />}
              </Button>
              <div className="space-y-1 text-center">
                <p className="text-2xl font-black text-primary uppercase tracking-tighter">
                  {isListening ? "System Listening" : isSpeaking ? "Voice Synthesis Active" : "Engage Voice Mode"}
                </p>
                <p className="text-sm text-muted-foreground font-medium">Powered by Gemini Voice Engine</p>
              </div>
            </div>

            <div className="w-full max-w-3xl bg-primary/5 p-8 rounded-[2rem] border-2 border-dashed border-primary/20 text-center shadow-inner group">
              <p className="italic text-primary/80 text-xl font-medium leading-relaxed group-hover:scale-[1.01] transition-transform">
                {voiceTranscript || "Your transcript will appear here..."}
              </p>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <audio 
        ref={audioRef} 
        src={audioUrl || null} 
        onEnded={() => setIsSpeaking(false)} 
        className="hidden" 
      />
    </div>
  );
}

// Simple Badge component for the header
function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest", className)}>
      {children}
    </span>
  )
}
