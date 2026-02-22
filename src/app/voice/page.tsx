
"use client"

import { useState, useRef, useEffect } from 'react';
import { useHealthProfile } from '@/hooks/use-health-profile';
import { VoiceAvatar } from '@/components/voice/VoiceAvatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Mic, MicOff, Volume2, VolumeX, Sparkles, User, Globe, ChevronDown } from 'lucide-react';
import { interactiveVoiceAgent } from '@/ai/flows/interactive-voice-agent-flow';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function VoiceAgent() {
  const { profile, loading } = useHealthProfile();
  const { toast } = useToast();
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceOption, setVoiceOption] = useState<'male' | 'female'>('female');
  const [transcript, setTranscript] = useState('');
  const [kaiResponse, setKaiResponse] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Mock Voice Recording & Processing logic
  // Real voice apps use the MediaRecorder API + STT
  const startListening = () => {
    setIsListening(true);
    setTranscript('');
    setKaiResponse('');
    // For demo: Mock hearing something
    setTimeout(() => {
      stopListening("I'm feeling a bit stressed lately, can you help?");
    }, 2500);
  };

  const stopListening = async (text?: string) => {
    setIsListening(false);
    const spokenText = text || "How should I improve my sleep?";
    setTranscript(spokenText);
    
    // Process with Kai Voice Agent Flow
    await processVoiceInput(spokenText);
  };

  const processVoiceInput = async (text: string) => {
    try {
      setIsSpeaking(true);
      const result = await interactiveVoiceAgent({
        userText: text,
        voiceOption,
        healthProfile: `Name: ${profile.name}, Goals: ${profile.healthGoals.join(', ')}`
      });

      setKaiResponse(result.textResponse);
      setAudioUrl(result.spokenResponse);
    } catch (error) {
      console.error("Voice processing failed:", error);
      toast({
        title: "Voice Error",
        description: "I couldn't process your voice request right now.",
        variant: "destructive"
      });
      setIsSpeaking(false);
    }
  };

  useEffect(() => {
    if (audioUrl && audioRef.current) {
      audioRef.current.play();
      setIsSpeaking(true);
    }
  }, [audioUrl]);

  const handleAudioEnded = () => {
    setIsSpeaking(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-12 space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-headline font-bold text-primary">Voice Assistant</h1>
        <p className="text-muted-foreground text-lg">Speak naturally with Kai for personalized health guidance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
        {/* Left Side: Voice Options */}
        <div className="space-y-6">
          <Card className="rounded-3xl border-none shadow-lg bg-white overflow-hidden">
            <CardContent className="p-6 space-y-6">
              <h3 className="font-headline font-semibold text-lg flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary" />
                Settings
              </h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <span className="text-sm font-medium text-muted-foreground">Kai's Voice</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setVoiceOption('female')}
                      className={cn(
                        "flex-1 px-4 py-3 rounded-2xl text-sm font-medium transition-all flex items-center justify-center gap-2 border-2",
                        voiceOption === 'female' ? "bg-primary text-white border-primary shadow-md" : "bg-secondary/20 text-muted-foreground border-transparent"
                      )}
                    >
                      <User className="w-4 h-4" /> Female
                    </button>
                    <button
                      onClick={() => setVoiceOption('male')}
                      className={cn(
                        "flex-1 px-4 py-3 rounded-2xl text-sm font-medium transition-all flex items-center justify-center gap-2 border-2",
                        voiceOption === 'male' ? "bg-primary text-white border-primary shadow-md" : "bg-secondary/20 text-muted-foreground border-transparent"
                      )}
                    >
                      <User className="w-4 h-4" /> Male
                    </button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <div className="p-6 bg-accent/10 rounded-3xl border border-accent/20">
             <div className="flex items-center gap-3 mb-2 text-accent-foreground font-semibold">
               <Sparkles className="w-5 h-5" />
               <span>Pro Tip</span>
             </div>
             <p className="text-sm text-accent-foreground/80 leading-relaxed">
               Ask Kai about your specific health goals or mention your symptoms for personalized advice.
             </p>
          </div>
        </div>

        {/* Center: Avatar & Controls */}
        <div className="md:col-span-1 flex flex-col items-center justify-center space-y-12">
          <VoiceAvatar 
            gender={voiceOption} 
            isSpeaking={isSpeaking} 
            isListening={isListening} 
          />

          <Button
            size="lg"
            variant={isListening ? "destructive" : "default"}
            onClick={isListening ? () => stopListening() : startListening}
            className={cn(
              "w-24 h-24 rounded-full shadow-2xl transition-all hover:scale-110 active:scale-95",
              isListening ? "animate-pulse" : ""
            )}
          >
            {isListening ? (
              <MicOff className="w-10 h-10" />
            ) : (
              <Mic className="w-10 h-10" />
            )}
          </Button>
          
          <p className="text-lg font-medium text-primary animate-bounce">
            {isListening ? "I'm listening..." : isSpeaking ? "Kai is speaking..." : "Tap to talk"}
          </p>
        </div>

        {/* Right Side: Transcript & Response */}
        <div className="space-y-6">
           <Card className="rounded-3xl border-none shadow-lg bg-white overflow-hidden min-h-[300px] flex flex-col">
            <CardContent className="p-8 space-y-6 flex-1">
              <div className="space-y-2">
                 <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">You Said</span>
                 <p className={cn(
                   "text-lg font-medium leading-relaxed transition-opacity duration-500",
                   transcript ? "opacity-100" : "opacity-20 italic"
                 )}>
                   {transcript || "Speak to see your request here..."}
                 </p>
              </div>
              
              <div className="w-full h-px bg-secondary/30" />
              
              <div className="space-y-2">
                 <span className="text-xs font-bold uppercase tracking-widest text-primary/60">Kai's Response</span>
                 <p className={cn(
                   "text-lg font-medium leading-relaxed text-primary transition-opacity duration-500",
                   kaiResponse ? "opacity-100" : "opacity-20 italic"
                 )}>
                   {kaiResponse || "Response will appear here..."}
                 </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <audio 
        ref={audioRef} 
        src={audioUrl || null} 
        onEnded={handleAudioEnded} 
        className="hidden" 
      />
    </div>
  );
}
