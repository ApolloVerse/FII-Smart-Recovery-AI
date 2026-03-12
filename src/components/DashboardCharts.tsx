import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import type { Portfolio, MarketData } from '../database/supabase';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title
);

interface ChartsProps {
  portfolio: Portfolio[];
  marketData: Record<string, MarketData>;
}

export const DashboardCharts: React.FC<ChartsProps> = ({ portfolio, marketData }) => {
  // Dados para Composição da Carteira
  const doughnutData = {
    labels: portfolio.map(i => i.ticker),
    datasets: [
      {
        data: portfolio.map(i => i.quantity * (marketData[i.ticker]?.price || i.average_price)),
        backgroundColor: [
          '#1B2C1C',
          '#B5E942',
          '#D1EADF',
          '#34D399',
          '#10B981',
          '#059669',
        ],
        borderWidth: 0,
      },
    ],
  };

  // Dados para Dividendos Estimados por Ativo
  const barData = {
    labels: portfolio.map(i => i.ticker),
    datasets: [
      {
        label: 'Dividendo Mensal Est. (R$)',
        data: portfolio.map(i => {
          const price = marketData[i.ticker]?.price || i.average_price;
          const dy = marketData[i.ticker]?.dividend_yield || 0;
          return (i.quantity * price * (dy / 12));
        }),
        backgroundColor: '#B5E942',
        borderRadius: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          font: { size: 12 }
        }
      },
    },
    maintainAspectRatio: false,
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      <div className="bg-white p-6 rounded-2xl border border-black/5 h-80">
        <h3 className="font-bold text-primary mb-4">Composição da Carteira</h3>
        <div className="h-60">
          <Doughnut data={doughnutData} options={options} />
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-2xl border border-black/5 h-80">
        <h3 className="font-bold text-primary mb-4">Renda por Ativo</h3>
        <div className="h-60">
          <Bar data={barData} options={options} />
        </div>
      </div>
    </div>
  );
};
