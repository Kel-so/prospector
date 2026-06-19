"use client";

import { useState, useEffect } from "react";
import { Search, Loader2, Sparkles, PlayCircle, Globe, ArrowRight, Clock, Plus } from "lucide-react";
import { getGenerativeModel } from "firebase/ai";
import { ai, db } from "@/lib/firebase";
import { doc, getDoc, collection, addDoc, query, orderBy, onSnapshot } from "firebase/firestore";

export default function SearchDashboard() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [strategy, setStrategy] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, "strategy_history"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setHistory(data);
    });

    return () => unsubscribe();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    setLoading(true);
    setStrategy(null);
    
    try {
      const icpDoc = await getDoc(doc(db, "settings", "icp"));
      const icp = icpDoc.exists() ? icpDoc.data() : null;
      
      const icpContext = icp 
        ? `Nicho alvo: ${icp.niche}. Dores que resolvo: ${icp.painPoints}. Minha Solução: ${icp.solution}.`
        : "Nenhum ICP configurado. Foque em oferecer edição de vídeos de alta retenção.";

      const model = getGenerativeModel(ai, { model: "gemini-2.5-flash" });
      
      const prompt = `
        Aja como um estrategista de vendas especialista em prospecção de YouTubers e criadores de conteúdo.
        O usuário (editor de vídeo) encontrou o seguinte link de um possível cliente: ${url}
        
        O Perfil Ideal de Cliente (ICP) do editor é o seguinte:
        ${icpContext}
        
        Crie uma ESTRATÉGIA DE ABORDAGEM PERSONALIZADA (Outbound) para este prospect.
        Seja direto, prático e focado em fechar negócio. A resposta deve conter:
        1. Análise Rápida: O que presumir sobre esse prospect.
        2. Dica de Abordagem: Qual o melhor ângulo para chamar a atenção dele.
        3. Script de Mensagem Pronta: Uma mensagem direta para WhatsApp ou Instagram DM, casual, que não pareça robótica.
      `;

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      setStrategy(text);

      // Save to History
      await addDoc(collection(db, "strategy_history"), {
        url,
        strategy: text,
        createdAt: new Date()
      });

    } catch (error) {
      console.error("Erro ao gerar estratégia:", error);
      alert("Houve um erro ao analisar este lead. Verifique se a API do Gemini está ativada.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToCRM = async (prospectUrl: string, prospectStrategy: string) => {
    try {
      await addDoc(collection(db, "leads"), {
        name: prospectUrl.replace('https://', ''),
        category: "Prospector AI",
        instagram: prospectUrl.includes('instagram') ? prospectUrl : "",
        source: "outbound",
        notes: prospectStrategy,
        createdAt: new Date()
      });
      alert("Salvo no CRM como Outbound!");
    } catch (error) {
      console.error(error);
      alert("Erro ao salvar no CRM.");
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Sparkles className="text-blue-500" />
          Prospector AI
        </h1>
        <p className="text-neutral-400">
          Gere roteiros personalizados para prospectar clientes ideais.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 flex flex-col gap-8">
          <form onSubmit={handleSearch} className="bg-neutral-900 border border-neutral-800 p-6 rounded-3xl">
            <h2 className="text-xl font-bold text-white mb-4">Nova Análise</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">URL (YouTube/Insta)</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
                  <input
                    type="url"
                    required
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Search className="w-5 h-5" /> Analisar</>}
              </button>
            </div>
          </form>

          {/* Histórico */}
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-3xl flex-1 flex flex-col">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-neutral-400" />
              Últimas Análises
            </h2>
            <div className="space-y-3 overflow-y-auto max-h-[400px] pr-2">
              {history.map((item) => (
                <div key={item.id} className="p-4 bg-neutral-800 rounded-xl border border-neutral-700">
                  <p className="text-sm text-blue-400 truncate mb-2">{item.url}</p>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setStrategy(item.strategy)}
                      className="text-xs px-3 py-1.5 bg-neutral-700 hover:bg-neutral-600 text-white rounded-lg transition-colors"
                    >
                      Ver
                    </button>
                    <button 
                      onClick={() => handleSaveToCRM(item.url, item.strategy)}
                      className="text-xs px-3 py-1.5 bg-emerald-600/20 text-emerald-500 hover:bg-emerald-600/30 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> CRM
                    </button>
                  </div>
                </div>
              ))}
              {history.length === 0 && <p className="text-neutral-500 text-sm">Nenhum histórico.</p>}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center bg-neutral-900/50 border border-neutral-800 rounded-3xl border-dashed">
              <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
              <p className="text-neutral-400">A IA está lendo seu ICP e gerando a estratégia...</p>
            </div>
          ) : strategy ? (
            <div className="bg-neutral-900 border border-neutral-800 p-8 rounded-3xl h-full overflow-y-auto">
              <div className="flex items-center justify-between mb-6 pb-6 border-b border-neutral-800">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <PlayCircle className="w-6 h-6 text-blue-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">Estratégia Gerada</h2>
                </div>
                <button 
                  onClick={() => handleSaveToCRM(url, strategy)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-xl transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Adicionar ao CRM
                </button>
              </div>
              
              <div className="prose prose-invert max-w-none text-neutral-300">
                {strategy.split('\n').map((line, i) => (
                  <p key={i} className="mb-4">{line}</p>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center bg-neutral-900/50 border border-neutral-800 rounded-3xl border-dashed">
              <p className="text-neutral-500">Insira um link ao lado para gerar uma estratégia.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
