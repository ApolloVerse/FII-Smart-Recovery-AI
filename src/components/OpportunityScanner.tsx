import React from 'react';
import { Card } from './Card';
import { Radar, ArrowUpRight, Percent } from 'lucide-react';
import type { Opportunity } from '../services/ScannerService';

interface OpportunityScannerProps {
  opportunities: Opportunity[];
}

export const OpportunityScanner: React.FC<OpportunityScannerProps> = ({ opportunities }) => {
  if (opportunities.length === 0) return null;

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Radar className="text-accent" />
        <h3 className="font-bold text-primary text-xl">Scanner de Oportunidades</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {opportunities.slice(0, 4).map((opp) => (
          <Card key={opp.ticker} className="border-t-4 border-t-accent hover:scale-[1.02] transition-transform cursor-pointer">
            <div className="flex justify-between items-start mb-3">
              <h4 className="text-lg font-black text-primary">{opp.ticker}</h4>
              <span className="bg-accent/20 text-primary text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
                <Percent size={10} /> {opp.discount.toFixed(1)}% OFF
              </span>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">P/VP</span>
                <span className="font-bold text-primary">{opp.pvp.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">DY Anual</span>
                <span className="font-bold text-green-600">{(opp.dy * 100).toFixed(1)}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Preço</span>
                <span className="font-bold text-primary">R$ {opp.price.toFixed(2)}</span>
              </div>
            </div>

            <button className="w-full mt-4 text-xs font-bold text-primary bg-secondary/30 py-2 rounded-lg hover:bg-secondary/50 transition-colors flex items-center justify-center gap-1">
              Ver Detalhes <ArrowUpRight size={12} />
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
};
