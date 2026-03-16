"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSkinwiseStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Leaf, ArrowRight, ShieldCheck, Zap, Heart } from 'lucide-react';
import Image from 'next/image';

export default function LandingPage() {
  const { profile, loading } = useSkinwiseStore();
  const router = useRouter();

  useEffect(() => {
    if (!loading && profile?.isOnboarded) {
      router.push('/dashboard');
    }
  }, [loading, profile, router]);

  if (loading) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero */}
      <div className="px-6 pt-16 pb-12 flex flex-col items-center text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white shadow-xl shadow-primary/20 mb-8">
          <Leaf size={32} />
        </div>
        <h1 className="text-4xl font-bold font-headline tracking-tight mb-4">
          Wise Choices for <span className="text-primary">Clearer Skin</span>
        </h1>
        <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
          The first AI-driven food analyzer tailored to your skin type. Eat with confidence, glow with health.
        </p>
        
        <Button 
          size="lg" 
          className="rounded-full px-8 py-7 text-lg shadow-lg hover:shadow-xl transition-all"
          onClick={() => router.push('/onboarding')}
        >
          Start Your Glow Up <ArrowRight className="ml-2" />
        </Button>
      </div>

      {/* Features */}
      <div className="px-6 grid gap-6 pb-20 max-w-4xl mx-auto w-full">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-border flex gap-4">
          <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center text-accent shrink-0">
            <Zap size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-lg">AI Meal Analysis</h3>
            <p className="text-sm text-muted-foreground mt-1">Snap your food. Our AI detects oil, sugar, and dairy content instantly.</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-border flex gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-lg">Skin Impact Prediction</h3>
            <p className="text-sm text-muted-foreground mt-1">Real-time risk assessment: "One more oily meal today might trigger a breakout."</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-border flex gap-4">
          <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center text-red-500 shrink-0">
            <Heart size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-lg">Cycle Syncing</h3>
            <p className="text-sm text-muted-foreground mt-1">Tracks hormonal shifts to adjust dietary advice for your specific phase.</p>
          </div>
        </div>
      </div>
    </div>
  );
}