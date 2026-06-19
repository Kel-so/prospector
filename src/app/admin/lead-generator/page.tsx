"use client";

import { useState } from "react";
import { Radar, Loader2, MapPin, Briefcase, Plus, Check, Mail, Camera, MessageSquare } from "lucide-react";
import { getGenerativeModel, Schema } from "firebase/ai";
import { ai, db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";

interface GeneratedLead {
  name: string;
  category: string;
  instagram: string;
  whatsapp: string;
  email: string;
  description: string;
  saved?: boolean;
}

export default function LeadGenerator() {
  const [location, setLocation] = useState("");
  const [niche, setNiche] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<GeneratedLead[]>([]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location || !niche) return;

    setLoading(true);
    setResults([]);

    try {
      // Usando Gemini para simular um scraping baseado na web.
      const model = getGenerativeModel(ai, { 
        model: "gemini-2.5-flash",
        generationConfig: {
          responseMimeType: "application/json"
        }
      });
      
      const prompt = `
        Aja como uma ferramenta de web scraping e geração de leads empresariais.
        Sua missão é buscar e gerar uma lista realista de 6 potenciais clientes (empresas ou criadores de conteúdo) reais ou muito verossímeis que se encaixam no nicho: "${niche}" e na localidade: "${location}".
        
        Você deve gerar um JSON formatado exatamente como um array de objetos. Cada objeto deve conter:
        - "name": Nome da empresa ou criador
        - "category": Subnicho exato
        - "instagram": Um arroba realista (ex: @clinica.estetica.sp)
        - "whatsapp": Um numero ficticio ou real para contato (ex: 11999999999)
        - "email": Um email de contato realista
        - "description": Breve resumo do que eles fazem e por que precisam de edição de vídeo.
        
        Retorne APENAS o JSON Array.
      `;

      const result = await model.generateContent(prompt);
      const textResponse = result.response.text();
      let parsedLeads: GeneratedLead[] = JSON.parse(textResponse);
      
      // Initialize saved state
      parsedLeads = parsedLeads.map(l => ({ ...l, saved: false }));
      setResults(parsedLeads);

    } catch (error) {
      console.error("Erro na geração:", error);
      alert("Falha ao gerar os leads. Tente refinar sua busca.");
    } finally {
      setLoading(false);
    }
  };

  const saveLead = async (lead: GeneratedLead, index: number) => {
    try {
      await addDoc(collection(db, "leads"), {
        name: lead.name,
        category: lead.category,
        instagram: lead.instagram,
        whatsapp: lead.whatsapp,
        email: lead.email,
        source: "outbound",
        notes: lead.description,
        createdAt: new Date()
      });

      // Update UI state to show it was saved
      const newResults = [...results];
      newResults[index].saved = true;
      setResults(newResults);

    } catch (error) {
      console.error("Erro ao salvar:", error);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Radar className="text-emerald-500" />
          Gerador de Leads (Outbound)
        </h1>
        <p className="text-neutral-400">
          Encontre novos clientes em potencial baseados no seu nicho e localidade usando a inteligência do sistema.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="bg-neutral-900 border border-neutral-800 p-6 rounded-3xl mb-8 flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-neutral-400 mb-2">Nicho / Tipo de Serviço</label>
          <div className="relative">
            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
            <input
              type="text"
              required
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              placeholder="Ex: Clínicas de Estética, Imobiliárias, Dentistas"
            />
          </div>
        </div>

        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-neutral-400 mb-2">Localidade</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              placeholder="Ex: São Paulo, Rio de Janeiro, Brasil"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full md:w-auto px-8 py-3 h-[50px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Gerar Lista"}
        </button>
      </form>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-emerald-500 mb-4" />
          <p className="text-neutral-400">Varrendo dados da web e gerando lista de potenciais clientes...</p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((lead, index) => (
            <div key={index} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 flex flex-col hover:border-emerald-500/30 transition-colors">
              <h3 className="text-xl font-bold text-white mb-1 line-clamp-1">{lead.name}</h3>
              <p className="text-sm text-emerald-400 mb-4">{lead.category}</p>
              
              <p className="text-sm text-neutral-400 mb-6 flex-1">{lead.description}</p>
              
              <div className="space-y-2 mb-6 text-sm">
                {lead.instagram && (
                  <div className="flex items-center gap-2 text-neutral-300">
                    <Camera className="w-4 h-4 text-pink-500" /> {lead.instagram}
                  </div>
                )}
                {lead.whatsapp && (
                  <div className="flex items-center gap-2 text-neutral-300">
                    <MessageSquare className="w-4 h-4 text-green-500" /> {lead.whatsapp}
                  </div>
                )}
                {lead.email && (
                  <div className="flex items-center gap-2 text-neutral-300">
                    <Mail className="w-4 h-4 text-blue-500" /> {lead.email}
                  </div>
                )}
              </div>

              <button
                onClick={() => saveLead(lead, index)}
                disabled={lead.saved}
                className={`w-full py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                  lead.saved 
                    ? "bg-neutral-800 text-emerald-500 border border-emerald-500/30 cursor-not-allowed" 
                    : "bg-emerald-600 hover:bg-emerald-700 text-white"
                }`}
              >
                {lead.saved ? <><Check className="w-4 h-4" /> Adicionado ao CRM</> : <><Plus className="w-4 h-4" /> Salvar no CRM</>}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
