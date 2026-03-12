import React, { useState } from 'react';
import { supabase } from '../database/supabase';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Card } from '../components/Card';
import { Wallet, Mail, Lock, Eye, ChevronRight } from 'lucide-react';

export const AuthPage: React.FC<{ mode: 'login' | 'register' }> = ({ mode }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (mode === 'register') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        alert('Verifique seu e-mail para confirmar o cadastro!');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAF8] p-6">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl font-bold tracking-tighter text-primary uppercase">FII SMART RECOVERY</span>
          </div>
          
          <div className="w-20 h-20 bg-primary rounded-3xl flex items-center justify-center shadow-xl shadow-primary/20">
            <Wallet className="text-accent w-10 h-10" />
          </div>
          
          <div className="space-y-1">
            <h1 className="text-4xl font-bold text-primary tracking-tight">Welcome Back</h1>
            <p className="text-text-muted max-w-[280px] mx-auto leading-tight">
              Securely manage your financial recovery with AI power
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleAuth} className="space-y-6 mt-8">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-primary ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted/50" />
                <input
                  type="email"
                  placeholder="name@company.com"
                  className="w-full bg-white border border-black/5 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-primary/5 transition-all text-primary font-medium"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-primary">Password</label>
                <button type="button" className="text-[10px] font-bold text-primary/60 hover:text-primary">Forgot?</button>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted/50" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full bg-white border border-black/5 rounded-2xl py-4 pl-12 pr-12 outline-none focus:ring-2 focus:ring-primary/5 transition-all text-primary font-medium"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted/50 hover:text-primary transition-colors"
                >
                  <Eye className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {error && <p className="text-sm text-red-500 text-center font-medium bg-red-50 p-3 rounded-xl">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white rounded-2xl py-5 font-bold flex items-center justify-center gap-2 hover:bg-primary/95 active:scale-[0.98] transition-all shadow-lg shadow-primary/20"
          >
            {loading ? 'Processing...' : (
              <>
                Sign In <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-black/5"></div>
          </div>
          <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest">
            <span className="bg-[#F8FAF8] px-4 text-text-muted/40">Or continue with</span>
          </div>
        </div>

        {/* Social Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <button type="button" className="flex items-center justify-center gap-3 bg-white border border-black/5 rounded-2xl py-4 font-bold text-primary hover:bg-white/80 transition-all">
            <img src="https://www.google.com/favicon.ico" className="w-4 h-4 grayscale opacity-70" alt="Google" />
            Google
          </button>
          <button type="button" className="flex items-center justify-center gap-3 bg-white border border-black/5 rounded-2xl py-4 font-bold text-primary hover:bg-white/80 transition-all">
            <img src="https://www.apple.com/favicon.ico" className="w-4 h-4 grayscale opacity-70" alt="Apple" />
            Apple
          </button>
        </div>

        {/* Footer */}
        <div className="text-center pt-4">
          <p className="text-sm text-text-muted font-medium">
            Don't have an account? <button onClick={() => window.location.href = mode === 'login' ? '/register' : '/login'} className="text-primary font-bold hover:underline">Sign up for free</button>
          </p>
        </div>

        {/* AI Banner */}
        <div className="bg-primary rounded-3xl p-6 flex items-center justify-between group cursor-pointer hover:bg-primary/95 transition-all">
          <div className="space-y-1">
            <h4 className="text-accent font-bold text-lg">Recovery AI is ready</h4>
            <p className="text-white/60 text-sm">Join 50,000+ users reclaiming assets</p>
          </div>
          <ChevronRight className="text-white w-6 h-6 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </div>
  );
};
