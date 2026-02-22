
"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useHealthProfile } from '@/hooks/use-health-profile';
import { ChevronRight, ChevronLeft, Sparkles, CheckCircle2, Heart, Brain, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { assessmentSummaryGenerator } from '@/ai/flows/assessment-summary-generator';

const QUESTIONS = [
  {
    id: 'basic',
    title: "Let's start with the basics",
    icon: Sparkles,
    fields: [
      { name: 'name', label: 'What should I call you?', type: 'text', placeholder: 'Enter your name' },
      { name: 'age', label: 'How old are you?', type: 'number', placeholder: 'Years' },
      { name: 'gender', label: 'Gender identity', type: 'select', options: ['Male', 'Female', 'Non-binary', 'Prefer not to say'] }
    ]
  },
  {
    id: 'physical',
    title: "Physical Wellbeing",
    icon: Activity,
    fields: [
      { name: 'medicalConditions', label: 'Any medical conditions I should know about?', type: 'textarea', placeholder: 'e.g., Hypertension, Diabetes, Asthma...' },
      { name: 'medications', label: 'Are you currently taking any medications?', type: 'textarea', placeholder: 'List medications and dosages' }
    ]
  },
  {
    id: 'mental',
    title: "Mental & Emotional Health",
    icon: Brain,
    fields: [
      { name: 'mentalNotes', label: 'How have you been feeling lately? (Mental wellbeing, sleep, stress)', type: 'textarea', placeholder: 'Share any mental health goals or current challenges...' }
    ]
  },
  {
    id: 'goals',
    title: "Your Health Goals",
    icon: Heart,
    fields: [
      { name: 'goals', label: 'What are you hoping to achieve with Kai?', type: 'textarea', placeholder: 'e.g., Manage stress, stay active, monitor symptoms...' }
    ]
  }
];

export default function Onboarding() {
  const router = useRouter();
  const { updateProfile } = useHealthProfile();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<any>({});
  const [isSummarizing, setIsSummarizing] = useState(false);

  const totalSteps = QUESTIONS.length;
  const progress = ((step + 1) / totalSteps) * 100;
  const currentQuestion = QUESTIONS[step];

  const handleInputChange = (name: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleNext = async () => {
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      await finishAssessment();
    }
  };

  const finishAssessment = async () => {
    setIsSummarizing(true);
    try {
      // Generate a summary using the AI flow
      const summary = await assessmentSummaryGenerator({
        assessmentResponses: JSON.stringify(formData),
        additionalHealthInfo: "User completed the initial gamified onboarding."
      });

      updateProfile({
        name: formData.name,
        age: parseInt(formData.age),
        gender: formData.gender,
        mentalWellbeingNotes: formData.mentalNotes,
        healthGoals: formData.goals?.split('\n').filter((g: string) => g.trim() !== ''),
        onboardingCompleted: true
      });

      router.push('/chat');
    } catch (error) {
      console.error("Summary generation failed:", error);
      // Fallback update if AI fails
      updateProfile({ onboardingCompleted: true });
      router.push('/chat');
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-4 text-center">
        <h1 className="text-3xl font-headline font-bold text-primary">Assessment</h1>
        <p className="text-muted-foreground">The more I know, the better I can assist you.</p>
        <div className="flex items-center gap-4">
          <Progress value={progress} className="h-2 rounded-full" />
          <span className="text-sm font-medium text-primary whitespace-nowrap">{step + 1} of {totalSteps}</span>
        </div>
      </div>

      <Card className="border-none shadow-xl bg-white overflow-hidden rounded-3xl">
        <CardContent className="p-8 space-y-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-primary/10 rounded-2xl text-primary">
              <currentQuestion.icon className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-headline font-semibold">{currentQuestion.title}</h2>
          </div>

          <div className="space-y-6">
            {currentQuestion.fields.map((field) => (
              <div key={field.name} className="space-y-2">
                <Label htmlFor={field.name} className="text-base font-medium text-foreground">{field.label}</Label>
                {field.type === 'textarea' ? (
                  <Textarea
                    id={field.name}
                    placeholder={field.placeholder}
                    className="min-h-[120px] rounded-2xl bg-secondary/20 border-none focus-visible:ring-primary/30"
                    value={formData[field.name] || ''}
                    onChange={(e) => handleInputChange(field.name, e.target.value)}
                  />
                ) : field.type === 'select' ? (
                  <div className="grid grid-cols-2 gap-3">
                    {field.options?.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => handleInputChange(field.name, opt)}
                        className={cn(
                          "px-4 py-3 rounded-2xl text-sm font-medium transition-all border-2",
                          formData[field.name] === opt 
                            ? "bg-primary text-white border-primary shadow-lg scale-[1.02]" 
                            : "bg-secondary/20 text-muted-foreground border-transparent hover:bg-secondary/40"
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                ) : (
                  <Input
                    id={field.name}
                    type={field.type}
                    placeholder={field.placeholder}
                    className="h-14 rounded-2xl bg-secondary/20 border-none focus-visible:ring-primary/30 text-lg"
                    value={formData[field.name] || ''}
                    onChange={(e) => handleInputChange(field.name, e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between items-center px-4">
        <Button
          variant="ghost"
          onClick={() => setStep(step - 1)}
          disabled={step === 0 || isSummarizing}
          className="rounded-2xl text-muted-foreground"
        >
          <ChevronLeft className="w-5 h-5 mr-2" />
          Back
        </Button>
        <Button
          size="lg"
          onClick={handleNext}
          disabled={isSummarizing}
          className="rounded-2xl px-8 h-14 bg-primary text-white font-semibold text-lg hover:scale-105 active:scale-95 shadow-lg"
        >
          {isSummarizing ? (
            "Finalizing..."
          ) : step === totalSteps - 1 ? (
            <span className="flex items-center">Complete <CheckCircle2 className="w-5 h-5 ml-2" /></span>
          ) : (
            <span className="flex items-center">Continue <ChevronRight className="w-5 h-5 ml-2" /></span>
          )}
        </Button>
      </div>
    </div>
  );
}
