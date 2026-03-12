import type { MarketData } from '../database/supabase';

export interface Opportunity {
  ticker: string;
  pvp: number;
  dy: number;
  price: number;
  discount: number;
}

export const ScannerService = {
  findOpportunities(marketData: Record<string, MarketData>): Opportunity[] {
    return Object.values(marketData)
      .filter(data => data.pvp < 0.95 && data.dividend_yield > 0.09) // P/VP < 0.95 e DY > 9% ao ano
      .map(data => ({
        ticker: data.ticker,
        pvp: data.pvp,
        dy: data.dividend_yield,
        price: data.price,
        discount: (1 - data.pvp) * 100
      }))
      .sort((a, b) => b.discount - a.discount);
  }
};
