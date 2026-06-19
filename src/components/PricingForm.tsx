"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ArrowRight, CheckCircle2, Loader2, PlaySquare, Smartphone } from "lucide-react";

type Format = "youtube" | "shorts" | "both";
type Pace = "padrao" | "dinamica";

export default function PricingForm() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [format, setFormat] = useState<Format | null>(null);
  const [pace, setPace] = useState<Pace | null>(null);
  const [videoCount, setVideoCount] = useState<number>(4);

  // Pricing Logic (Mock)
  const calculatePrice = () => {
    let base = 0;
    if (format === "youtube") base = 300;
    if (format === "shorts") base = 150;
    if (format === "both") base = 400;

    const multiplier = pace === "dinamica" ? 1.3 : 1;
    return Math.floor(base * videoCount * multiplier);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !whatsapp) return;

    setLoading(true);
    try {
      const priceEstimate = calculatePrice();
      await addDoc(collection(db, "leads"), {
        name,
        whatsapp,
        format,
        pace,
        videoCount,
        priceEstimate,
        status: "novo",
        createdAt: serverTimestamp()
      });
      setStep(5); // Success step
    } catch (error) {
      console.error("Erro ao salvar lead:", error);
      alert("Houve um erro ao enviar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep((prev) => prev + 1);

  return (
    <div className="w-full max-w-xl mx-auto bg-neutral-900/50 backdrop-blur-xl border border-neutral-800 p-8 rounded-3xl shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-neutral-800">
        <motion.div 
          className="h-full bg-blue-500"
          initial={{ width: "0%" }}
          animate={{ width: `${(step / 4) * 100}%` }}
        />
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <h2 className="text-2xl font-bold text-white">Qual formato de vídeo você precisa?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => { setFormat("youtube"); nextStep(); }}
                className="p-6 rounded-2xl border border-neutral-700 bg-neutral-800/50 hover:bg-neutral-800 hover:border-blue-500 transition-all text-left group"
              >
                <PlaySquare className="w-8 h-8 text-neutral-400 group-hover:text-blue-500 mb-4" />
                <h3 className="text-white font-semibold">YouTube (Horizontal)</h3>
                <p className="text-sm text-neutral-400 mt-2">Vídeos longos, vlogs, tutoriais.</p>
              </button>
              <button
                onClick={() => { setFormat("shorts"); nextStep(); }}
                className="p-6 rounded-2xl border border-neutral-700 bg-neutral-800/50 hover:bg-neutral-800 hover:border-blue-500 transition-all text-left group"
              >
                <Smartphone className="w-8 h-8 text-neutral-400 group-hover:text-blue-500 mb-4" />
                <h3 className="text-white font-semibold">Shorts / Reels (Vertical)</h3>
                <p className="text-sm text-neutral-400 mt-2">Vídeos curtos de alta retenção.</p>
              </button>
            </div>
            <button
              onClick={() => { setFormat("both"); nextStep(); }}
              className="w-full p-4 rounded-xl border border-neutral-700 bg-neutral-800/50 hover:bg-neutral-800 hover:border-blue-500 transition-all text-center text-white"
            >
              Preciso de ambos os formatos
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <h2 className="text-2xl font-bold text-white">Qual o estilo de edição?</h2>
            <div className="space-y-4">
              <button
                onClick={() => { setPace("padrao"); nextStep(); }}
                className="w-full p-6 rounded-2xl border border-neutral-700 bg-neutral-800/50 hover:bg-neutral-800 hover:border-blue-500 transition-all text-left"
              >
                <h3 className="text-white font-semibold text-lg">Padrão / Clean</h3>
                <p className="text-sm text-neutral-400 mt-1">Cortes precisos, color grading básico, legendas simples. Ideal para aulas e podcasts.</p>
              </button>
              <button
                onClick={() => { setPace("dinamica"); nextStep(); }}
                className="w-full p-6 rounded-2xl border border-neutral-700 bg-neutral-800/50 hover:bg-neutral-800 hover:border-blue-500 transition-all text-left"
              >
                <h3 className="text-white font-semibold text-lg">Retenção Extrema (Dinâmica)</h3>
                <p className="text-sm text-neutral-400 mt-1">Efeitos sonoros, B-rolls, animações gráficas, legendas animadas. Estilo MrBeast/Ali Abdaal.</p>
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <h2 className="text-2xl font-bold text-white">Quantos vídeos por mês?</h2>
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <span className="text-4xl font-bold text-blue-500">{videoCount} vídeos</span>
                <span className="text-neutral-400">/mês</span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                value={videoCount}
                onChange={(e) => setVideoCount(Number(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <button
                onClick={nextStep}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                Ver Estimativa <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center space-y-2 mb-8">
              <h2 className="text-2xl font-bold text-white">Seu orçamento estimado</h2>
              <p className="text-neutral-400">Para receber uma proposta exata, deixe seu contato.</p>
              <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 py-4">
                ~R$ {calculatePrice()},00 <span className="text-lg text-neutral-500 font-normal">/mês</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1">Seu Nome</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Como gostaria de ser chamado?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1">WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="(11) 99999-9999"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 mt-4 bg-white text-black hover:bg-neutral-200 font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Solicitar Orçamento Oficial"}
              </button>
            </form>
          </motion.div>
        )}

        {step === 5 && (
          <motion.div
            key="step5"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6 py-8"
          >
            <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10 text-emerald-500" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Solicitação Recebida!</h2>
              <p className="text-neutral-400">
                Sua estimativa foi salva e eu entrarei em contato pelo WhatsApp em até 24h para conversarmos sobre o seu projeto.
              </p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="text-blue-500 hover:text-blue-400 text-sm font-medium"
            >
              Fazer nova simulação
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
