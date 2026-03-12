import React from 'react';
import { Card } from './Card';
import { Lightbulb, ArrowRight, AlertCircle } from 'lucide-react';
import type { StrategySuggestion } from '../services/StrategyEngine';
import { cn } from '../utils/cn';

interface StrategySectionProps {
  suggestions: StrategySuggestion[];
}

export const StrategySection: React.FC<StrategySectionProps> = ({ suggestions }) => {
  if (suggestions.length === 0) return null;

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="text-accent" />
        <h3 className="font-bold text-primary text-xl">Sugestões Estratégicas AI</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {suggestions.slice(0, 3).map((s, idx) => (
          <Card key={idx} className="border-l-4 border-l-accent flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-accent bg-primary px-2 py-0.5 rounded">
                  {s.ticker}
                </span>
                {s.priority === 'high' && (
                  <span className="flex items-center gap-1 text-xs font-bold text-red-500">
                    <AlertCircle size={12} /> Alta Prioridade
                  </span>
                )}
              </div>
              <h4 className="font-bold text-primary mb-2">{s.title}</h4>
              <p className="text-sm text-text-muted mb-4">{s.description}</p>
            </div>
            
            <div className="pt-4 border-t border-black/5">
              <p className="text-xs font-medium text-primary/60 mb-3 italic">Impacto: {s.impact}</p>
              <button className="text-sm font-bold text-primary flex items-center gap-1 hover:gap-2 transition-all">
                Simular Aporte <ArrowRight size={16} />
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
