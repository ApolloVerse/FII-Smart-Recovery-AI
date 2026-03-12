import type { Portfolio, MarketData } from '../database/supabase';

export const FinancialEngine = {
  // Calcula Lucro ou Prejuízo Total
  calculateProfitLoss(portfolio: Portfolio[], marketData: Record<string, MarketData>) {
    return portfolio.reduce((acc, item) => {
      const currentPrice = marketData[item.ticker]?.price || item.average_price;
      const totalCost = item.quantity * item.average_price;
      const currentValue = item.quantity * currentPrice;
      return acc + (currentValue - totalCost);
    }, 0);
  },

  // Projeta Dividendos Mensais (baseado no DY atual)
  calculateDividendProjection(portfolio: Portfolio[], marketData: Record<string, MarketData>) {
    return portfolio.reduce((acc, item) => {
      const currentPrice = marketData[item.ticker]?.price || item.average_price;
      const dy = marketData[item.ticker]?.dividend_yield || 0;
      const monthlyDy = dy / 12;
      return acc + (item.quantity * currentPrice * monthlyDy);
    }, 0);
  },

  // Calcula tempo estimado de recuperação (meses)
  calculateRecoveryTime(profitLoss: number, monthlyDividends: number) {
    if (profitLoss >= 0) return 0;
    if (monthlyDividends <= 0) return Infinity;
    return Math.abs(profitLoss) / monthlyDividends;
  }
};
