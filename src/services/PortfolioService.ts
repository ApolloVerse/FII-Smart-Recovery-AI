import { supabase } from '../database/supabase';
import type { Portfolio, Transaction } from '../database/supabase';

import { LogService } from './LogService';

export const PortfolioService = {
  async getPortfolio(userId: string): Promise<Portfolio[]> {
    const { data, error } = await supabase
      .from('portfolios')
      .select('*')
      .eq('user_id', userId)
      .order('ticker', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async addAsset(userId: string, asset: Omit<Portfolio, 'id' | 'user_id' | 'updated_at'>) {
    // 1. Add to portfolio (or update if exists)
    const { data: existing } = await supabase
      .from('portfolios')
      .select('*')
      .eq('user_id', userId)
      .eq('ticker', asset.ticker.toUpperCase())
      .single();

    if (existing) {
      const newQuantity = Number(existing.quantity) + Number(asset.quantity);
      const newAveragePrice = (
        (Number(existing.quantity) * Number(existing.average_price)) + 
        (Number(asset.quantity) * Number(asset.average_price))
      ) / newQuantity;

      const { error } = await supabase
        .from('portfolios')
        .update({ 
          quantity: newQuantity, 
          average_price: newAveragePrice,
          updated_at: new Date().toISOString()
        })
        .eq('id', existing.id);
      
      if (error) throw error;
      await LogService.logAction(userId, 'update_asset', { ticker: asset.ticker, quantity: asset.quantity });
    } else {
      const { error } = await supabase
        .from('portfolios')
        .insert([{
          user_id: userId,
          ticker: asset.ticker.toUpperCase(),
          quantity: asset.quantity,
          average_price: asset.average_price
        }]);
      
      if (error) throw error;
      await LogService.logAction(userId, 'add_asset', { ticker: asset.ticker, quantity: asset.quantity });
    }

    // 2. Log transaction
    const { error: txError } = await supabase
      .from('transactions')
      .insert([{
        user_id: userId,
        ticker: asset.ticker.toUpperCase(),
        quantity: asset.quantity,
        price: asset.average_price,
        type: 'buy'
      }]);

    if (txError) throw txError;
  },

  async deleteAsset(assetId: string) {
    const { error } = await supabase
      .from('portfolios')
      .delete()
      .eq('id', assetId);
    
    if (error) throw error;
  }
};
