
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSkinwiseStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, ArrowRight, UserCircle } from 'lucide-react';
import type { SkinType, HealthIssue, MenstrualStatus } from '@/lib/types';

export default function OnboardingPage() {
  const router = useRouter();
  const { saveProfile } = useSkinwiseStore();
  const [step, setStep] = useState(1);
  
  const [formData, setFormData] = useState({
    age: 25,
    weight: 65,
    gender: 'Female' as 'Male' | 'Female' | 'Other',
    skinType: 'Normal' as SkinType,
    healthIssues: [] as HealthIssue[],
    menstrualCycleStatus: 'none' as MenstrualStatus,
  });

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  const toggleHealthIssue = (issue: HealthIssue) => {
    setFormData(prev => ({
      ...prev,
      healthIssues: prev.healthIssues.includes(issue)
        ? prev.healthIssues.filter(i => i !== issue)
        : [...prev.healthIssues, issue]
    }));
  };

  const handleFinish = () => {
    saveProfile({
      ...formData,
      isOnboarded: true,
    });
    router.push('/dashboard');
  };

  const handleNumberChange = (field: 'age' | 'weight', value: string) => {
    if (value === '') {
      setFormData(prev => ({ ...prev, [field]: 0 }));
      return;
    }
    const numValue = parseInt(value, 10);
    setFormData(prev => ({
      ...prev,
      [field]: isNaN(numValue) ? 0 : numValue
    }));
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 max-w-md mx-auto">
      <div className="w-full flex justify-between items-center mb-8">
        <Button variant="ghost" size="icon" onClick={() => step === 1 ? router.push('/') : prevStep()}>
          <ArrowLeft />
        </Button>
        <div className="flex gap-2">
          {[1, 2, 3].map(i => (
            <div key={i} className={`w-2 h-2 rounded-full transition-colors ${step === i ? 'bg-primary' : 'bg-muted'}`} />
          ))}
        </div>
        <div className="w-10" />
      </div>

      <Card className="w-full border-none shadow-xl bg-white rounded-3xl">
        <CardHeader className="text-center pt-10">
          <UserCircle size={48} className="mx-auto text-primary mb-2" />
          <CardTitle className="text-2xl">
            {step === 1 && "About You"}
            {step === 2 && "Skin Profile"}
            {step === 3 && "Health Status"}
          </CardTitle>
          <CardDescription>
            {step === 1 && "Basic details for personalized calculation."}
            {step === 2 && "Help us understand your skin's needs."}
            {step === 3 && "Any specific concerns we should know?"}
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-10 pt-4">
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input 
                  id="age" 
                  type="number" 
                  value={formData.age || ''} 
                  onChange={(e) => handleNumberChange('age', e.target.value)}
                  className="rounded-xl"
                  placeholder="Enter your age"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">Weight (kg)</Label>
                <Input 
                  id="weight" 
                  type="number" 
                  value={formData.weight || ''} 
                  onChange={(e) => handleNumberChange('weight', e.target.value)}
                  className="rounded-xl"
                  placeholder="Enter your weight"
                />
              </div>
              <div className="space-y-3">
                <Label>Gender</Label>
                <RadioGroup 
                  value={formData.gender} 
                  onValueChange={(v: any) => setFormData({...formData, gender: v})}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Male" id="male" />
                    <Label htmlFor="male">Male</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Female" id="female" />
                    <Label htmlFor="female">Female</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Other" id="other" />
                    <Label htmlFor="other">Other</Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-3">
                <Label>What's your primary skin type?</Label>
                <RadioGroup 
                  value={formData.skinType} 
                  onValueChange={(v: any) => setFormData({...formData, skinType: v})}
                  className="grid gap-3"
                >
                  {['Oily', 'Dry', 'Combination', 'Normal'].map(type => (
                    <Label 
                      key={type}
                      className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all cursor-pointer ${formData.skinType === type ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/20'}`}
                    >
                      <span>{type}</span>
                      <RadioGroupItem value={type} />
                    </Label>
                  ))}
                </RadioGroup>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="space-y-3">
                <Label>Do you deal with any of these?</Label>
                <div className="grid gap-3">
                  {['Acne', 'Pimples', 'Allergies', 'Chronic diseases'].map(issue => (
                    <div 
                      key={issue} 
                      onClick={() => toggleHealthIssue(issue as HealthIssue)}
                      className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all cursor-pointer ${formData.healthIssues.includes(issue as HealthIssue) ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/20'}`}
                    >
                      <span className="text-sm font-medium">{issue}</span>
                      <Checkbox checked={formData.healthIssues.includes(issue as HealthIssue)} />
                    </div>
                  ))}
                </div>
              </div>

              {formData.gender === 'Female' && (
                <div className="space-y-3 pt-4 border-t">
                  <Label>Current Cycle Phase (Optional)</Label>
                  <RadioGroup 
                    value={formData.menstrualCycleStatus} 
                    onValueChange={(v: any) => setFormData({...formData, menstrualCycleStatus: v})}
                    className="grid grid-cols-1 gap-2"
                  >
                    {[
                      { label: 'On Period', value: 'on period' },
                      { label: 'Coming Soon', value: 'close to period' },
                      { label: 'Finished', value: 'finished period' },
                      { label: 'Prefer not to say', value: 'none' }
                    ].map(p => (
                      <div key={p.value} className="flex items-center space-x-2 p-2">
                        <RadioGroupItem value={p.value} id={p.value} />
                        <Label htmlFor={p.value} className="text-sm">{p.label}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              )}
            </div>
          )}

          <Button 
            className="w-full mt-10 rounded-2xl h-14 text-lg shadow-lg hover:shadow-primary/20" 
            onClick={step === 3 ? handleFinish : nextStep}
          >
            {step === 3 ? "Complete Profile" : "Continue"} <ArrowRight className="ml-2" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
