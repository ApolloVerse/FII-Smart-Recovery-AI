import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type User = {
  id: string;
  email: string;
  created_at: string;
};

export type Portfolio = {
  id: string;
  user_id: string;
  ticker: string;
  quantity: number;
  average_price: number;
  updated_at: string;
};

export type Transaction = {
  id: string;
  user_id: string;
  ticker: string;
  quantity: number;
  price: number;
  date: string;
  type: 'buy' | 'sell';
};

export type Dividend = {
  id: string;
  ticker: string;
  date: string;
  value: number;
};

export type MarketData = {
  ticker: string;
  price: number;
  dividend_yield: number;
  pvp: number;
  updated_at: string;
};

export type FiiAnalysis = {
  ticker: string;
  score: number;
  risk_level: 'low' | 'medium' | 'high';
  discount_percentage: number;
  updated_at: string;
};
