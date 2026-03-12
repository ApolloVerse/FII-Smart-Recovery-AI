import type { Portfolio, MarketData } from '../database/supabase';

export interface Alert {
  id: string;
  type: 'info' | 'warning' | 'success';
  message: string;
  ticker?: string;
}

export const AlertService = {
  generateAlerts(portfolio: Portfolio[], marketData: Record<string, MarketData>): Alert[] {
    const alerts: Alert[] = [];

    portfolio.forEach(item => {
      const data = marketData[item.ticker];
      if (!data) return;

      // Alerta: Abaixo do preço médio
      if (data.price < item.average_price) {
        alerts.push({
          id: `avg-${item.ticker}`,
          type: 'success',
          message: `${item.ticker} está abaixo do seu preço médio! Ótima hora para baixar o PM.`,
          ticker: item.ticker
        });
      }

      // Alerta: DY muito alto (Oportunidade ou Risco)
      if (data.dividend_yield > 0.12) {
        alerts.push({
          id: `dy-${item.ticker}`,
          type: 'warning',
          message: `${item.ticker} com Dividend Yield de ${(data.dividend_yield * 100).toFixed(1)}%. Verifique a sustentabilidade.`,
          ticker: item.ticker
        });
      }
    });

    return alerts;
  }
};
