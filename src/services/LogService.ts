import { supabase } from '../database/supabase';

export const LogService = {
  async logAction(userId: string, action: string, details: any = {}) {
    const { error } = await supabase
      .from('logs')
      .insert([{
        user_id: userId,
        action,
        details
      }]);
    
    if (error) console.error('Erro ao registrar log:', error);
  }
};
