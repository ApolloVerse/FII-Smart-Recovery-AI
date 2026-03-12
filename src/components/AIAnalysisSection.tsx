import React, { useState } from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { Sparkles, ShieldCheck, AlertTriangle, TrendingUp } from 'lucide-react';
import { AIEngine, type AIAnalysisResult } from '../services/AIEngine';
import type { MarketData } from '../database/supabase';
import { cn } from '../utils/cn';

interface AIAnalysisSectionProps {
  marketData: Record<string, MarketData>;
}

export const AIAnalysisSection: React.FC<AIAnalysisSectionProps> = ({ marketData }) => {
  const [selectedTicker, setSelectedTicker] = useState('');
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!selectedTicker || !marketData[selectedTicker]) return;
    
    setLoading(true);
    try {
      const result = await AIEngine.analyzeFII(selectedTicker, marketData[selectedTicker]);
      setAnalysis(result);
    } catch (error) {
      alert("Erro ao processar análise.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="text-accent" />
        <h3 className="font-bold text-primary text-xl">Análise Profunda com IA</h3>
      </div>

      <Card className="bg-primary text-white overflow-hidden">
        <div className="flex flex-col md:flex-row gap-6 items-center">
          <div className="flex-1">
            <h4 className="text-xl font-bold mb-2">Obtenha um Score de Investimento</h4>
            <p className="text-white/60 text-sm mb-4">
              Nossa IA analisa fundamentos, riscos e oportunidades para cada FII da sua carteira.
            </p>
            <div className="flex gap-3">
              <select 
                className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white outline-none focus:ring-2 focus:ring-accent/50"
                value={selectedTicker}
                onChange={(e) => setSelectedTicker(e.target.value)}
              >
                <option value="" className="text-primary">Selecionar FII...</option>
                {Object.keys(marketData).map(ticker => (
                  <option key={ticker} value={ticker} className="text-primary">{ticker}</option>
                ))}
              </select>
              <Button 
                variant="accent" 
                onClick={handleAnalyze} 
                disabled={loading || !selectedTicker}
                className="gap-2"
              >
                {loading ? 'Analisando...' : 'Analisar Agora'}
              </Button>
            </div>
          </div>

          {analysis && (
            <div className="flex-1 bg-white/5 p-6 rounded-2xl border border-white/10 w-full">
              <div className="flex justify-between items-center mb-4">
                <span className="text-2xl font-black text-accent">{analysis.ticker}</span>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-widest text-white/40">AI Score</p>
                  <p className="text-3xl font-black text-accent">{analysis.score}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  {analysis.risk_level === 'low' ? <ShieldCheck className="text-green-400" size={18} /> : <AlertTriangle className="text-yellow-400" size={18} />}
                  <span className="text-sm font-bold">Risco {analysis.risk_level.toUpperCase()}</span>
                </div>
                <p className="text-sm text-white/80 leading-relaxed">
                  {analysis.recommendation}
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
