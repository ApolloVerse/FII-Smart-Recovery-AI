/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StrictMode, useState, useEffect, ReactNode } from 'react';
import { cn } from './utils/cn';
import { AuthProvider, useAuth } from './services/AuthContext';
import { AuthPage } from './app/AuthPage';
import { LayoutDashboard, PieChart, Wallet, TrendingUp, LogOut, Menu, Plus, Trash2, ArrowUpRight, ArrowDownRight, Clock, ChevronRight } from 'lucide-react';
import { Button } from './components/Button';
import { AddAssetModal } from './components/AddAssetModal';
import { DashboardCharts } from './components/DashboardCharts';
import { StrategySection } from './components/StrategySection';
import { AIAnalysisSection } from './components/AIAnalysisSection';
import { OpportunityScanner } from './components/OpportunityScanner';
import { PortfolioService } from './services/PortfolioService';
import { StrategyEngine } from './services/StrategyEngine';
import { ScannerService } from './services/ScannerService';

import { MarketDataService } from './services/MarketDataService';
import { FinancialEngine } from './financial-engine';
import { AlertCenter } from './components/AlertCenter';
import { AlertService } from './services/AlertService';
import type { Portfolio, MarketData } from './database/supabase';

function MainApp() {
  const { user, loading, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'home' | 'wallet' | 'analysis' | 'profile'>('home');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [portfolio, setPortfolio] = useState<Portfolio[]>([]);
  const [marketData, setMarketData] = useState<Record<string, MarketData>>({});
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (user) {
      const loadData = async () => {
        const p = await PortfolioService.getPortfolio(user.id);
        setPortfolio(p);
        
        if (p.length > 0) {
          const tickers = p.map(i => i.ticker);
          const m = await MarketDataService.getMarketData(tickers);
          setMarketData(m);
        }
      };
      loadData();
    }
  }, [user, refreshKey]);

  const totalCost = portfolio.reduce((acc, item) => acc + (item.quantity * item.average_price), 0);
  const currentValue = portfolio.reduce((acc, item) => {
    const price = marketData[item.ticker]?.price || item.average_price;
    return acc + (item.quantity * price);
  }, 0);
  const profitLoss = currentValue - totalCost;
  const monthlyDividends = FinancialEngine.calculateDividendProjection(portfolio, marketData);
  const recoveryMonths = FinancialEngine.calculateRecoveryTime(profitLoss, monthlyDividends);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    const path = window.location.pathname;
    if (path === '/register') return <AuthPage mode="register" />;
    return <AuthPage mode="login" />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAF8] pb-24">
      {/* Header */}
      <header className="bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-10 border-b border-black/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Wallet className="text-accent w-5 h-5" />
          </div>
          <span className="font-bold text-primary tracking-tight">FII SMART</span>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2 text-primary/60 hover:text-primary transition-colors">
            <Clock size={20} />
          </button>
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-primary font-bold text-xs">
            {user.email?.[0].toUpperCase()}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="px-6 py-6">
        {activeTab === 'home' && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4">
              <div className="bg-primary p-6 rounded-3xl text-white shadow-xl shadow-primary/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <TrendingUp size={80} />
                </div>
                <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-1">Total Value</p>
                <h2 className="text-3xl font-bold mb-4">R$ {currentValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
                <div className="flex gap-4">
                  <div>
                    <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Monthly Div.</p>
                    <p className="font-bold text-accent">R$ {monthlyDividends.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                  </div>
                  <div>
                    <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Total P/L</p>
                    <p className={cn("font-bold", profitLoss >= 0 ? "text-green-400" : "text-red-400")}>
                      {profitLoss >= 0 ? '+' : ''}R$ {Math.abs(profitLoss).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Insights Section */}
            <div className="bg-white p-6 rounded-3xl border border-black/5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-primary flex items-center gap-2">
                  <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                  AI Insights
                </h3>
                <span className="text-[10px] font-bold text-accent bg-accent/10 px-2 py-1 rounded-full uppercase tracking-widest">Live Analysis</span>
              </div>
              
              <div className="bg-[#F8FAF8] p-4 rounded-2xl border border-black/5">
                <p className="text-xs text-text-muted mb-1">Recovery Projection</p>
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-bold text-primary">
                    {recoveryMonths === 0 ? 'Recovered' : recoveryMonths === Infinity ? '---' : `${Math.ceil(recoveryMonths)} Months`}
                  </span>
                  <span className="text-[10px] font-bold text-green-500 mb-1 flex items-center">
                    <ArrowUpRight size={12} /> 12% faster
                  </span>
                </div>
              </div>

              {/* Placeholder for Chart */}
              <div className="h-32 w-full bg-gradient-to-b from-accent/5 to-transparent rounded-2xl flex items-end px-2 gap-1">
                {[40, 60, 45, 70, 55, 85, 65, 90, 75, 95].map((h, i) => (
                  <div key={i} className="flex-1 bg-accent/20 rounded-t-sm" style={{ height: `${h}%` }} />
                ))}
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-bold text-primary uppercase tracking-widest">AI Strategy Checklist</p>
                <div className="space-y-2">
                  <StrategyItem label="Diversify into Logistics" completed />
                  <StrategyItem label="Rebalance Paper Funds" completed />
                  <StrategyItem label="Increase DY Exposure" />
                </div>
              </div>
            </div>

            {/* Opportunities Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-primary">Discounted FIIs</h3>
                <button className="text-xs font-bold text-accent uppercase tracking-widest">View All</button>
              </div>
              <div className="bg-white rounded-3xl border border-black/5 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FAF8] border-b border-black/5">
                    <tr>
                      <th className="px-4 py-3 font-bold text-primary uppercase tracking-widest">Ticker</th>
                      <th className="px-4 py-3 font-bold text-primary uppercase tracking-widest">P/VP</th>
                      <th className="px-4 py-3 font-bold text-primary uppercase tracking-widest">DY</th>
                      <th className="px-4 py-3 font-bold text-primary uppercase tracking-widest text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    <OpportunityRow ticker="HGLG11" pvp="0.92" dy="0.85%" score="9.4" />
                    <OpportunityRow ticker="KNIP11" pvp="0.88" dy="1.12%" score="8.9" />
                    <OpportunityRow ticker="VISC11" pvp="0.95" dy="0.78%" score="8.5" />
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'wallet' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-primary">My Wallet</h2>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-primary/20"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-black/5">
                <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Total Equity</p>
                <p className="text-lg font-bold text-primary">R$ {currentValue.toLocaleString('pt-BR')}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-black/5">
                <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Monthly Div.</p>
                <p className="text-lg font-bold text-accent">R$ {monthlyDividends.toLocaleString('pt-BR')}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 bg-primary text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2">
                <Plus size={16} /> Add FII
              </button>
              <button className="flex-1 bg-white border border-black/5 text-primary py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2">
                <TrendingUp size={16} /> Import B3
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-[10px] font-bold text-primary uppercase tracking-widest ml-1">Assets</p>
              {portfolio.map(asset => (
                <div key={asset.id}>
                  <AssetCard 
                    asset={asset} 
                    marketData={marketData[asset.ticker]} 
                    onDelete={async () => {
                      await PortfolioService.deleteAsset(asset.id);
                      setRefreshKey(prev => prev + 1);
                    }}
                  />
                </div>
              ))}
              {portfolio.length === 0 && (
                <div className="bg-white p-8 rounded-3xl border border-dashed border-black/10 text-center">
                  <p className="text-text-muted text-sm">No assets found. Start building your portfolio!</p>
                </div>
              )}
            </div>

            <div className="bg-accent/10 p-4 rounded-2xl border border-accent/20 flex gap-3">
              <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center flex-shrink-0">
                <TrendingUp className="text-primary w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-primary">Diversification Tip</p>
                <p className="text-[10px] text-primary/60">Your portfolio is 80% concentrated in Paper Funds. Consider Logistics for balance.</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analysis' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-primary">AI Analysis</h2>
            
            <div className="flex gap-4 border-b border-black/5">
              <button className="pb-2 border-b-2 border-accent text-primary font-bold text-sm">Overview</button>
              <button className="pb-2 text-text-muted font-medium text-sm">AI Scores</button>
              <button className="pb-2 text-text-muted font-medium text-sm">Scanner</button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-black/5">
                <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Market Sentiment</p>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="font-bold text-primary">Bullish</span>
                </div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-black/5">
                <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">AI Confidence</p>
                <span className="font-bold text-accent">92%</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-black/5 space-y-4">
              <h3 className="font-bold text-primary">Top AI Rated Funds</h3>
              <div className="space-y-3">
                <RatingItem ticker="HGLG11" score={9.8} trend="up" />
                <RatingItem ticker="KNIP11" score={9.4} trend="up" />
                <RatingItem ticker="VISC11" score={8.9} trend="down" />
              </div>
            </div>

            <div className="bg-primary p-6 rounded-3xl text-white space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold">Discounted Opportunities</h3>
                <span className="text-[10px] font-bold text-accent bg-accent/20 px-2 py-1 rounded-full">3 NEW</span>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl">
                  <div>
                    <p className="font-bold">BTLG11</p>
                    <p className="text-[10px] text-white/40">Logistics • P/VP 0.89</p>
                  </div>
                  <button className="bg-accent text-primary px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest">Analyze</button>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-black/5 space-y-4">
              <h3 className="font-bold text-primary">Risk Exposure AI Analysis</h3>
              <div className="flex items-center justify-center py-4">
                <div className="relative w-32 h-32">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="64" cy="64" r="50" fill="transparent" stroke="#F1F5F9" strokeWidth="12" />
                    <circle cx="64" cy="64" r="50" fill="transparent" stroke="#F27D26" strokeWidth="12" strokeDasharray="314" strokeDashoffset="100" />
                    <circle cx="64" cy="64" r="50" fill="transparent" stroke="#141414" strokeWidth="12" strokeDasharray="314" strokeDashoffset="250" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-xl font-bold text-primary">Low</span>
                    <span className="text-[8px] font-bold text-text-muted uppercase">Risk Level</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-accent rounded-full" />
                  <span className="text-[10px] font-bold text-primary">Paper (65%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  <span className="text-[10px] font-bold text-primary">Logistics (25%)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="space-y-6">
            <div className="flex flex-col items-center text-center space-y-4 pt-4">
              <div className="relative">
                <div className="w-24 h-24 rounded-3xl bg-primary flex items-center justify-center text-white text-3xl font-bold shadow-xl shadow-primary/20">
                  {user.email?.[0].toUpperCase()}
                </div>
                <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-accent rounded-xl flex items-center justify-center border-4 border-[#F8FAF8]">
                  <Plus size={16} className="text-primary" />
                </button>
              </div>
              <div>
                <h2 className="text-xl font-bold text-primary">Lino Botelho</h2>
                <p className="text-sm text-text-muted">{user.email}</p>
              </div>
              <div className="flex gap-4">
                <div className="bg-white px-4 py-2 rounded-xl border border-black/5">
                  <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Portfolios</p>
                  <p className="font-bold text-primary">1</p>
                </div>
                <div className="bg-white px-4 py-2 rounded-xl border border-black/5">
                  <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Watchlists</p>
                  <p className="font-bold text-primary">12</p>
                </div>
                <div className="bg-white px-4 py-2 rounded-xl border border-black/5">
                  <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Active Alerts</p>
                  <p className="font-bold text-primary">4</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-[10px] font-bold text-primary uppercase tracking-widest ml-1">Account Settings</p>
              <div className="bg-white rounded-3xl border border-black/5 overflow-hidden">
                <ProfileItem icon={<Wallet size={18} />} label="Subscription & Billing" value="Pro Plan" />
                <ProfileItem icon={<Clock size={18} />} label="Alert Preferences" value="Enabled" />
                <ProfileItem icon={<Lock size={18} />} label="Security & Password" />
              </div>
            </div>

            <button 
              onClick={signOut}
              className="w-full bg-red-50 text-red-500 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-100 transition-colors"
            >
              <LogOut size={20} /> Log Out
            </button>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-black/5 px-6 py-4 flex justify-between items-center z-20">
        <NavTab active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<LayoutDashboard size={24} />} label="Home" />
        <NavTab active={activeTab === 'wallet'} onClick={() => setActiveTab('wallet')} icon={<Wallet size={24} />} label="Wallet" />
        <NavTab active={activeTab === 'analysis'} onClick={() => setActiveTab('analysis')} icon={<TrendingUp size={24} />} label="Analysis" />
        <NavTab active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} icon={<LogOut size={24} className="rotate-180" />} label="Profile" />
      </nav>

      <AddAssetModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={() => setRefreshKey(prev => prev + 1)} 
      />
    </div>
  );
}

function StrategyItem({ label, completed = false }: { label: string, completed?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className={cn("w-5 h-5 rounded-md flex items-center justify-center border transition-colors", 
        completed ? "bg-accent border-accent text-primary" : "border-black/10")}>
        {completed && <Plus size={12} className="rotate-45" />}
      </div>
      <span className={cn("text-xs font-medium", completed ? "text-primary/40 line-through" : "text-primary")}>{label}</span>
    </div>
  );
}

function OpportunityRow({ ticker, pvp, dy, score }: { ticker: string, pvp: string, dy: string, score: string }) {
  return (
    <tr className="hover:bg-background/50 transition-colors">
      <td className="px-4 py-4 font-bold text-primary">{ticker}</td>
      <td className="px-4 py-4 text-accent font-bold">{pvp}</td>
      <td className="px-4 py-4 font-medium">{dy}</td>
      <td className="px-4 py-4 text-right">
        <span className="bg-primary text-white px-2 py-1 rounded-lg font-bold">{score}</span>
      </td>
    </tr>
  );
}

function AssetCard({ asset, marketData, onDelete }: { asset: Portfolio, marketData?: MarketData, onDelete: () => void | Promise<void> }) {
  const currentPrice = marketData?.price || 0;
  const result = (currentPrice - asset.average_price) * asset.quantity;
  
  return (
    <div className="bg-white p-4 rounded-2xl border border-black/5 flex items-center justify-between group">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center text-primary font-bold">
          {asset.ticker.substring(0, 4)}
        </div>
        <div>
          <p className="font-bold text-primary">{asset.ticker}</p>
          <p className="text-[10px] text-text-muted uppercase tracking-widest">{asset.quantity} Units • R$ {Number(asset.average_price).toFixed(2)}</p>
        </div>
      </div>
      <div className="text-right flex items-center gap-4">
        <div>
          <p className="font-bold text-primary">R$ {currentPrice.toFixed(2)}</p>
          <p className={cn("text-[10px] font-bold", result >= 0 ? "text-green-500" : "text-red-500")}>
            {result >= 0 ? '+' : ''}R$ {Math.abs(result).toFixed(2)}
          </p>
        </div>
        <button onClick={onDelete} className="p-2 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

function RatingItem({ ticker, score, trend }: { ticker: string, score: number, trend: 'up' | 'down' }) {
  return (
    <div className="flex items-center justify-between p-3 bg-[#F8FAF8] rounded-2xl border border-black/5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-primary font-bold border border-black/5">
          {ticker.substring(0, 4)}
        </div>
        <span className="font-bold text-primary">{ticker}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="font-bold text-primary">{score}</span>
        {trend === 'up' ? <ArrowUpRight size={16} className="text-green-500" /> : <ArrowDownRight size={16} className="text-red-500" />}
      </div>
    </div>
  );
}

function ProfileItem({ icon, label, value }: { icon: ReactNode, label: string, value?: string }) {
  return (
    <button className="w-full flex items-center justify-between p-4 hover:bg-background transition-colors border-b border-black/5 last:border-0">
      <div className="flex items-center gap-3">
        <div className="text-primary/60">{icon}</div>
        <span className="text-sm font-medium text-primary">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        {value && <span className="text-xs font-bold text-accent uppercase tracking-widest">{value}</span>}
        <ChevronRight size={16} className="text-text-muted" />
      </div>
    </button>
  );
}

function NavTab({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn("flex flex-col items-center gap-1 transition-all", active ? "text-primary" : "text-text-muted/40 hover:text-primary/60")}
    >
      <div className={cn("p-1 rounded-xl transition-all", active && "bg-accent/10 text-accent")}>
        {icon}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
    </button>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

