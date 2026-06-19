"use client";

import { useState, useEffect } from "react";
import { db, auth } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { Save, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function ICPConfig() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  
  const [niche, setNiche] = useState("");
  const [channelSize, setChannelSize] = useState("");
  const [painPoints, setPainPoints] = useState("");
  const [solution, setSolution] = useState("");

  useEffect(() => {
    const fetchICP = async () => {
      if (!user) return;
      try {
        const docRef = doc(db, "settings", "icp");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setNiche(data.niche || "");
          setChannelSize(data.channelSize || "");
          setPainPoints(data.painPoints || "");
          setSolution(data.solution || "");
        }
      } catch (error) {
        console.error("Erro ao buscar ICP:", error);
      } finally {
        setFetching(false);
      }
    };
    fetchICP();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      await setDoc(doc(db, "settings", "icp"), {
        niche,
        channelSize,
        painPoints,
        solution,
        updatedAt: new Date()
      });
      alert("Configurações do ICP salvas com sucesso!");
    } catch (error) {
      console.error("Erro ao salvar ICP:", error);
      alert("Erro ao salvar.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="p-8 text-neutral-400">Carregando...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Ideal Customer Profile (ICP)</h1>
        <p className="text-neutral-400">
          Defina aqui as características do cliente perfeito. O sistema usará isso para orientar 
          a IA do Prospector na hora de criar mensagens de abordagem automáticas.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-neutral-900 border border-neutral-800 p-8 rounded-3xl space-y-6">
        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-2">Nicho Alvo</label>
          <input
            type="text"
            required
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-blue-500 transition-colors"
            placeholder="Ex: Canais de Finanças, Empreendedorismo, Podcasts"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-2">Tamanho do Canal / Público Ideal</label>
          <input
            type="text"
            required
            value={channelSize}
            onChange={(e) => setChannelSize(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-blue-500 transition-colors"
            placeholder="Ex: Entre 10k e 100k inscritos (Canais que já faturam mas tem edição caseira)"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-2">Principais Dores do Cliente</label>
          <textarea
            required
            value={painPoints}
            onChange={(e) => setPainPoints(e.target.value)}
            rows={3}
            className="w-full px-4 py-3 rounded-xl bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-blue-500 transition-colors resize-none"
            placeholder="Ex: Vídeos chatos, retenção caindo no minuto 2, falta de tempo para editar."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-2">A Sua Solução (O que você vende)</label>
          <textarea
            required
            value={solution}
            onChange={(e) => setSolution(e.target.value)}
            rows={3}
            className="w-full px-4 py-3 rounded-xl bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-blue-500 transition-colors resize-none"
            placeholder="Ex: Ofereço edição dinâmica que aumenta a retenção em 40% usando cortes rápidos e B-rolls estratégicos."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70 ml-auto"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          Salvar Configurações
        </button>
      </form>
    </div>
  );
}
