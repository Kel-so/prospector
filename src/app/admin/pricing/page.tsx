"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { Save, Loader2, DollarSign } from "lucide-react";

const DEFAULT_PRICING = {
  categories: {
    "Vertical & Social": {
      "Corte Podcast": 100,
      "Reels Dinâmico": 200,
      "Criativo Ads": 250,
      "Dark Video / Quiz": 100
    },
    "Gameplay": {
      "Let's Play (Apenas Cortes)": 200,
      "Funny Moments": 400,
      "Stream Highlights": 250
    },
    "YouTube": {
      "Vlog Lifestyle": 350,
      "React / Comentário": 200,
      "Video Essay / Doc": 800
    },
    "B2B": {
      "VSL (Video Sales Letter)": 650,
      "Aula de Curso": 250,
      "Institucional": 550
    },
    "Eventos & Videoclipe": {
      "Videoclipe": 750,
      "Casamento (Filme)": 1000
    }
  },
  addons: {
    "Edição + Captação Diária": 1500,
    "Branding / Identidade": 2000
  }
};

export default function PricingConfig() {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [jsonConfig, setJsonConfig] = useState(JSON.stringify(DEFAULT_PRICING, null, 2));

  useEffect(() => {
    const fetchPricing = async () => {
      try {
        const docRef = doc(db, "settings", "pricing");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data().config) {
          setJsonConfig(JSON.stringify(docSnap.data().config, null, 2));
        }
      } catch (error) {
        console.error("Erro ao buscar Preços:", error);
      } finally {
        setFetching(false);
      }
    };
    fetchPricing();
  }, []);

  const handleSave = async () => {
    let parsed;
    try {
      parsed = JSON.parse(jsonConfig);
    } catch (e) {
      alert("O formato JSON é inválido. Corrija os erros antes de salvar.");
      return;
    }

    setLoading(true);
    try {
      await setDoc(doc(db, "settings", "pricing"), {
        config: parsed,
        updatedAt: new Date()
      });
      alert("Tabela de preços salva com sucesso!");
    } catch (error) {
      console.error("Erro ao salvar:", error);
      alert("Erro ao salvar.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="p-8 text-neutral-400 flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Carregando tabela de preços...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <DollarSign className="text-emerald-500" />
          Tabela de Preços (Calculadora Unitária)
        </h1>
        <p className="text-neutral-400 leading-relaxed max-w-2xl">
          Edite os valores unitários para cada estilo de vídeo. 
          O cliente seleciona a Categoria e o Estilo, e então digita a "Quantidade" desejada. A calculadora irá multiplicar o valor base do Estilo pela Quantidade.
        </p>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-3xl space-y-6">
        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-4">Configuração JSON</label>
          <textarea
            rows={24}
            value={jsonConfig}
            onChange={(e) => setJsonConfig(e.target.value)}
            className="w-full px-4 py-4 rounded-xl bg-neutral-950 border border-neutral-800 text-emerald-400 font-mono text-sm focus:outline-none focus:border-blue-500 transition-colors resize-none"
          />
        </div>

        <button
          onClick={handleSave}
          disabled={loading}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70 ml-auto shadow-[0_0_15px_rgba(37,99,235,0.4)] hover:shadow-[0_0_25px_rgba(37,99,235,0.6)]"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          Salvar Preços
        </button>
      </div>
    </div>
  );
}
