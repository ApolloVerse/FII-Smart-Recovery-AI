import { GoogleGenAI } from "@google/genai";
import type { MarketData } from "../database/supabase";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface AIAnalysisResult {
  ticker: string;
  score: number;
  risk_level: 'low' | 'medium' | 'high';
  recommendation: string;
  pros: string[];
  cons: string[];
}

export const AIEngine = {
  async analyzeFII(ticker: string, data: MarketData): Promise<AIAnalysisResult> {
    const prompt = `
      Você é um analista especialista em Fundos Imobiliários (FIIs) da B3.
      Analise o seguinte ativo com base nos dados de mercado atuais:
      Ticker: ${ticker}
      Preço Atual: R$ ${data.price.toFixed(2)}
      Dividend Yield Anual: ${(data.dividend_yield * 100).toFixed(2)}%
      P/VP: ${data.pvp.toFixed(2)}

      Forneça uma análise técnica em formato JSON com os seguintes campos:
      - score: (0 a 100)
      - risk_level: ('low', 'medium', 'high')
      - recommendation: (texto curto)
      - pros: (lista de strings)
      - cons: (lista de strings)
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      
      const text = response.text;
      
      // Extrair JSON da resposta (limpando possíveis marcações de markdown)
      const jsonStr = text.replace(/```json|```/g, "").trim();
      const analysis = JSON.parse(jsonStr);

      return {
        ticker,
        ...analysis
      };
    } catch (error) {
      console.error("Erro na análise da IA:", error);
      // Fallback para análise heurística simples se a IA falhar
      return {
        ticker,
        score: data.pvp < 1 ? 80 : 60,
        risk_level: data.pvp > 1.1 ? 'medium' : 'low',
        recommendation: "Análise baseada em indicadores quantitativos.",
        pros: ["P/VP atrativo", "Dividendos consistentes"],
        cons: ["Risco de mercado", "Volatilidade do setor"]
      };
    }
  }
};
