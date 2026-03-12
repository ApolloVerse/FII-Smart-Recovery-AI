import type { Portfolio, MarketData } from '../database/supabase';

export interface StrategySuggestion {
  ticker: string;
  type: 'average_price_reduction' | 'recovery_acceleration' | 'opportunity';
  title: string;
  description: string;
  impact: string;
  priority: 'low' | 'medium' | 'high';
}

export const StrategyEngine = {
  generateSuggestions(portfolio: Portfolio[], marketData: Record<string, MarketData>): StrategySuggestion[] {
    const suggestions: StrategySuggestion[] = [];

    portfolio.forEach(item => {
      const data = marketData[item.ticker];
      if (!data) return;

      // Sugestão 1: Redução de Preço Médio (Se preço atual < preço médio)
      if (data.price < item.average_price) {
        const discount = ((item.average_price - data.price) / item.average_price) * 100;
        suggestions.push({
          ticker: item.ticker,
          type: 'average_price_reduction',
          title: `Reduzir Preço Médio em ${item.ticker}`,
          description: `O ativo está sendo negociado com ${discount.toFixed(1)}% de desconto em relação ao seu preço médio.`,
          impact: 'Aumenta a margem de segurança e o yield on cost futuro.',
          priority: discount > 10 ? 'high' : 'medium'
        });
      }

      // Sugestão 2: Aceleração de Recuperação (Se prejuízo e DY alto)
      const profitLoss = (data.price - item.average_price) * item.quantity;
      if (profitLoss < 0 && data.dividend_yield > 0.10) {
        suggestions.push({
          ticker: item.ticker,
          type: 'recovery_acceleration',
          title: `Aportar para Recuperação Rápida`,
          description: `${item.ticker} possui um DY alto (${(data.dividend_yield * 100).toFixed(1)}%). Novos aportes aqui aceleram a recuperação do prejuízo via dividendos.`,
          impact: 'Reduz o tempo estimado de recuperação (Smart Recovery).',
          priority: 'high'
        });
      }
    });

    // Sugestão 3: Oportunidade de Mercado (P/VP muito baixo na carteira)
    portfolio.forEach(item => {
      const data = marketData[item.ticker];
      if (data && data.pvp < 0.90) {
        suggestions.push({
          ticker: item.ticker,
          type: 'opportunity',
          title: `Oportunidade de Valor em ${item.ticker}`,
          description: `O P/VP de ${data.pvp.toFixed(2)} indica que o fundo está sendo negociado com forte desconto patrimonial.`,
          impact: 'Potencial de ganho de capital na normalização do mercado.',
          priority: 'medium'
        });
      }
    });

    return suggestions.sort((a, b) => {
      const p = { high: 3, medium: 2, low: 1 };
      return p[b.priority] - p[a.priority];
    });
  }
};
