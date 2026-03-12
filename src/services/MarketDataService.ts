import { supabase } from '../database/supabase';
import type { MarketData } from '../database/supabase';

// Simulação de busca de dados de mercado (B3 / Status Invest)
export const MarketDataService = {
  async getMarketData(tickers: string[]): Promise<Record<string, MarketData>> {
    // Em um cenário real, aqui faríamos chamadas para uma API de mercado ou Scraper
    // Para o MVP, vamos simular dados realistas baseados nos tickers
    const mockData: Record<string, MarketData> = {};
    
    tickers.forEach(ticker => {
      const basePrice = 100;
      mockData[ticker] = {
        ticker,
        price: basePrice + (Math.random() * 20 - 10), // Preço flutuando entre 90 e 110
        dividend_yield: 0.08 + (Math.random() * 0.05), // DY entre 8% e 13%
        pvp: 0.85 + (Math.random() * 0.3), // P/VP entre 0.85 e 1.15
        updated_at: new Date().toISOString()
      };
    });

    return mockData;
  },

  async syncMarketData(tickers: string[]) {
    const data = await this.getMarketData(tickers);
    const updates = Object.values(data);
    
    const { error } = await supabase
      .from('market_data')
      .upsert(updates);
    
    if (error) console.error('Erro ao sincronizar dados de mercado:', error);
    return data;
  }
};
