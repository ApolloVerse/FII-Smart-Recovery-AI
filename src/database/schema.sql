/* 
  SCRIPT SQL PARA SUPABASE (POSTGRESQL)
  
  -- Tabela de Portfólios
  CREATE TABLE portfolios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    ticker TEXT NOT NULL,
    quantity DECIMAL NOT NULL DEFAULT 0,
    average_price DECIMAL NOT NULL DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  -- Tabela de Transações
  CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    ticker TEXT NOT NULL,
    quantity DECIMAL NOT NULL,
    price DECIMAL NOT NULL,
    date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    type TEXT CHECK (type IN ('buy', 'sell'))
  );

  -- Tabela de Dividendos
  CREATE TABLE dividends (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticker TEXT NOT NULL,
    date DATE NOT NULL,
    value DECIMAL NOT NULL
  );

  -- Tabela de Dados de Mercado
  CREATE TABLE market_data (
    ticker TEXT PRIMARY KEY,
    price DECIMAL NOT NULL,
    dividend_yield DECIMAL NOT NULL,
    pvp DECIMAL NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  -- Tabela de Análise de FIIs (IA)
  CREATE TABLE fii_analysis (
    ticker TEXT PRIMARY KEY,
    score DECIMAL NOT NULL,
    risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high')),
    discount_percentage DECIMAL NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  -- Tabela de Logs de Segurança
  CREATE TABLE logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  -- Índices para performance
  CREATE INDEX idx_logs_user ON logs(user_id);
  CREATE INDEX idx_portfolios_user ON portfolios(user_id);
  CREATE INDEX idx_transactions_user ON transactions(user_id);
  CREATE INDEX idx_transactions_ticker ON transactions(ticker);
  CREATE INDEX idx_dividends_ticker ON dividends(ticker);
*/
