import React, { useState } from 'react';
import { Card } from './Card';
import { Input } from './Input';
import { Button } from './Button';
import { X } from 'lucide-react';
import { PortfolioService } from '../services/PortfolioService';
import { useAuth } from '../services/AuthContext';

interface AddAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddAssetModal: React.FC<AddAssetModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [ticker, setTicker] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    try {
      await PortfolioService.addAsset(user.id, {
        ticker,
        quantity: Number(quantity),
        average_price: Number(price)
      });
      onSuccess();
      onClose();
      setTicker('');
      setQuantity('');
      setPrice('');
    } catch (error: any) {
      alert('Erro ao adicionar ativo: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-text-muted hover:text-primary">
          <X size={24} />
        </button>
        
        <h2 className="text-2xl font-bold text-primary mb-6">Adicionar FII</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Ticker (ex: MXRF11)"
            placeholder="MXRF11"
            value={ticker}
            onChange={(e) => setTicker(e.target.value.toUpperCase())}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Quantidade"
              type="number"
              placeholder="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
            <Input
              label="Preço Médio"
              type="number"
              step="0.01"
              placeholder="0,00"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>
          
          <Button type="submit" className="w-full py-4" disabled={loading}>
            {loading ? 'Salvando...' : 'Confirmar Cadastro'}
          </Button>
        </form>
      </Card>
    </div>
  );
};
