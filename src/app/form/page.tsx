"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Check, Loader2, FileText, ChevronRight, Video, Camera, Plus, ShoppingCart, Send, MapPin, Calendar, Palette, User, MessageSquare, Mail, Smartphone, Gamepad2, PlaySquare, Briefcase, PartyPopper, Scissors, Zap, Megaphone, BrainCircuit, MonitorPlay, Smile, Flame, MessageCircle, Film, TrendingUp, GraduationCap, Building2, Music, Heart, Building, Ticket, Sparkles, ScissorsSquare } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, addDoc, doc, getDoc } from "firebase/firestore";

const DEFAULT_PRICING: any = {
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
  }
};

type CartItem = {
  category: string;
  style: string;
  quantity: number;
  unitPrice: number;
};

const getIconForTitle = (title: string) => {
  const map: any = {
    "Vertical & Social": Smartphone,
    "Gameplay": Gamepad2,
    "YouTube": PlaySquare,
    "B2B": Briefcase,
    "Eventos & Videoclipe": PartyPopper,
    "Corte Podcast": Scissors,
    "Reels Dinâmico": Zap,
    "Criativo Ads": Megaphone,
    "Dark Video / Quiz": BrainCircuit,
    "Let's Play (Apenas Cortes)": MonitorPlay,
    "Funny Moments": Smile,
    "Stream Highlights": Flame,
    "Vlog Lifestyle": Camera,
    "React / Comentário": MessageCircle,
    "Video Essay / Doc": Film,
    "VSL (Video Sales Letter)": TrendingUp,
    "Aula de Curso": GraduationCap,
    "Institucional": Building2,
    "Videoclipe": Music,
    "Casamento (Filme)": Heart,
    "Conteúdo Institucional / Comercial / Drops": Building,
    "Cobertura de Evento": Ticket,
    "Clipe Musical / Fashion Film / Streetwear": Sparkles
  };
  return map[title] || null;
};

export default function FormPage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [pricingConfig, setPricingConfig] = useState<any>(DEFAULT_PRICING);

  // Global Info
  const [contact, setContact] = useState({ name: "", whatsapp: "", email: "" });
  const [service, setService] = useState<string>("");
  const [isRecurring, setIsRecurring] = useState(false);
  
  // Cart
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentCategory, setCurrentCategory] = useState("");
  const [currentStyle, setCurrentStyle] = useState("");
  const [currentQuantity, setCurrentQuantity] = useState(1);

  // Captação State
  const [captacaoNatureza, setCaptacaoNatureza] = useState("");
  const [eventoData, setEventoData] = useState("");
  const [eventoLocal, setEventoLocal] = useState("");
  const [eventoDuracao, setEventoDuracao] = useState("");
  const [eventoDias, setEventoDias] = useState(2);
  const [institucionalEstrutura, setInstitucionalEstrutura] = useState("");

  // Branding State
  const [brandingIdea, setBrandingIdea] = useState("");
  const [brandingAesthetics, setBrandingAesthetics] = useState("");

  useEffect(() => {
    const fetchPricing = async () => {
      try {
        const docRef = doc(db, "settings", "pricing");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data().config) {
          setPricingConfig(docSnap.data().config);
        }
      } catch (error) {
        console.error("Erro ao carregar preços", error);
      }
    };
    fetchPricing();
  }, []);

  // STATE MACHINE ROUTING
  // 0: Contact
  // 1: Service
  // 2: Captação Natureza
  // 3: Captação Details
  // 4: Branding Details
  // 5: Category (Platform)
  // 6: Style
  // 7: Quantity
  // 8: Cart
  // 9: Success

  const handleNext = () => {
    if (step === 0) setStep(1);
    else if (step === 1) {
      if (service === "Apenas Edição") setStep(5);
      else if (service === "Captação + Edição") setStep(2);
      else if (service === "Branding / Identidade") setStep(4);
    }
    else if (step === 2) setStep(3);
    else if (step === 3) setStep(5);
    else if (step === 4) submitForm(); // Branding finaliza
    else if (step === 5) setStep(6);
    else if (step === 6) setStep(7);
    else if (step === 7) {
      const unitPrice = pricingConfig.categories[currentCategory][currentStyle] || 0;
      setCart([...cart, { category: currentCategory, style: currentStyle, quantity: currentQuantity, unitPrice }]);
      setCurrentCategory("");
      setCurrentStyle("");
      setCurrentQuantity(1);
      setStep(8); // Vai pro Carrinho
    }
  };

  const handlePrev = () => {
    if (step === 1) setStep(0);
    else if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
    else if (step === 4) setStep(1);
    else if (step === 5) {
      if (service === "Apenas Edição") setStep(1);
      else if (service === "Captação + Edição") setStep(3);
    }
    else if (step === 6) setStep(5);
    else if (step === 7) setStep(6);
    else if (step === 8) setStep(5); // Voltar do carrinho para Categorias
  };

  const getCaptacaoPriceLabel = () => {
    if (service !== "Captação + Edição") return 0;
    if (captacaoNatureza === "Cobertura de Evento") {
      if (eventoDuracao === "Meio Período (Até 4h)") return 300;
      if (eventoDuracao === "Diária Completa (Até 8h)") return 600;
      if (eventoDuracao === "Múltiplos Dias") return 450 * eventoDias;
    } else {
      if (institucionalEstrutura === "Cliente fornece local (Câmera/Luz por nossa conta)") return 600;
      if (institucionalEstrutura === "Locar estúdio externo e direção do zero") return -1; // Variável
    }
    return 0;
  };

  const getExactPrice = () => {
    let total = 0;
    cart.forEach(item => total += item.unitPrice * item.quantity);
    
    const capPrice = getCaptacaoPriceLabel();
    if (capPrice > 0) total += capPrice;

    if (isRecurring) total = total * 0.7; // 30% OFF Global
    
    return total;
  };

  const submitForm = async () => {
    setLoading(true);
    try {
      const leadData = {
        ...contact,
        service,
        items: cart,
        isRecurring,
        captacao: { captacaoNatureza, eventoData, eventoLocal, eventoDuracao, eventoDias, institucionalEstrutura },
        branding: { brandingIdea, brandingAesthetics },
        priceEstimate: getExactPrice(),
        source: "inbound",
        createdAt: new Date()
      };

      // 1. Salvar no Firebase
      await addDoc(collection(db, "leads"), leadData);

      // 2. Disparar E-mails (Assíncrono, não trava a tela do cliente)
      fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadData),
      }).catch(err => console.error("Erro no disparo de email:", err));

      setStep(9);
    } catch (error) {
      console.error("Erro ao salvar:", error);
      alert("Houve um erro. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    if (step === 0) return contact.name.trim() !== "" && contact.whatsapp.trim() !== "";
    if (step === 1) return service !== "";
    if (step === 2) return captacaoNatureza !== "";
    if (step === 3) {
      if (captacaoNatureza === "Cobertura de Evento") return eventoData && eventoLocal && eventoDuracao;
      return institucionalEstrutura !== "";
    }
    if (step === 4) return brandingIdea !== "";
    if (step === 5) return currentCategory !== "";
    if (step === 6) return currentStyle !== "";
    return true;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const OptionCard = ({ selected, onClick, title, desc, icon: Icon, price, highlightColor = "red" }: any) => {
    const DynamicIcon = Icon || getIconForTitle(title);
    const isSelected = selected;
    return (
      <div
        onClick={onClick}
        className={`relative cursor-pointer p-4 rounded-2xl transition-all duration-300 flex items-center gap-4 ${
          isSelected 
            ? `bg-[#2a1313] border border-${highlightColor}-500/50 shadow-[0_0_15px_rgba(239,68,68,0.15)]` 
            : "bg-[#1A1A1A] border border-white/5 hover:bg-[#222]"
        }`}
      >
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
          isSelected ? `bg-${highlightColor}-500 text-white` : "bg-neutral-800 text-neutral-400"
        }`}>
          {DynamicIcon ? <DynamicIcon className="w-5 h-5" /> : (isSelected ? <Check className="w-5 h-5" /> : <div className="w-2 h-2 rounded-full bg-neutral-600" />)}
        </div>
        <div className="flex-1">
          <h3 className={`text-base font-semibold ${isSelected ? `text-${highlightColor}-100` : "text-neutral-300"}`}>{title}</h3>
          {desc && <p className={`text-xs mt-0.5 ${isSelected ? `text-${highlightColor}-300/70` : "text-neutral-500"}`}>{desc}</p>}
        </div>
        
        {price !== undefined && (
          <div className="px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold whitespace-nowrap">
            {typeof price === "number" ? `+ ${formatCurrency(price)}` : price}
          </div>
        )}

        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-white/5 group-hover:bg-white/10 transition-colors flex-shrink-0">
          <ChevronRight className={`w-4 h-4 ${isSelected ? `text-${highlightColor}-400` : "text-neutral-600"}`} />
        </div>
      </div>
    );
  };

  const availableCategories = Object.keys(pricingConfig.categories);
  const availableStyles = currentCategory ? Object.keys(pricingConfig.categories[currentCategory] || {}) : [];

  const firstName = contact.name.split(' ')[0] || "Líder";
  const totalValue = getExactPrice();
  const totalPriceFormatted = formatCurrency(totalValue);
  const capPrice = getCaptacaoPriceLabel();

  // Calcula % do step fake
  const progressPercent = Math.min((step / 8) * 100, 100);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/10 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-[480px] w-full bg-[#111]/80 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-6 md:p-8 shadow-2xl relative z-10 min-h-[500px] flex flex-col">
        
        {step < 9 && (
          <div className="w-full h-1 bg-white/10 rounded-full mb-8 overflow-hidden">
            <div className="h-full bg-red-500 transition-all duration-500" style={{ width: `${progressPercent}%` }} />
          </div>
        )}

        <div className="flex-1 flex flex-col justify-center relative">
          <AnimatePresence mode="wait">
            
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold mb-2">Para começarmos...</h2>
                  <p className="text-sm text-neutral-400">Como podemos entrar em contato com você?</p>
                </div>
                <div className="space-y-4">
                  <div className="relative">
                    <User className="absolute left-4 top-4 w-5 h-5 text-neutral-500" />
                    <input type="text" placeholder="Qual seu nome? (Obrigatório)" required value={contact.name} onChange={e => setContact({...contact, name: e.target.value})} className="w-full bg-[#1A1A1A] border border-white/5 rounded-xl pl-12 pr-4 py-4 text-sm text-white focus:outline-none focus:border-red-500 focus:bg-[#222] transition-all" />
                  </div>
                  <div className="relative">
                    <MessageSquare className="absolute left-4 top-4 w-5 h-5 text-neutral-500" />
                    <input type="tel" placeholder="WhatsApp (Obrigatório)" required value={contact.whatsapp} onChange={e => setContact({...contact, whatsapp: e.target.value})} className="w-full bg-[#1A1A1A] border border-white/5 rounded-xl pl-12 pr-4 py-4 text-sm text-white focus:outline-none focus:border-red-500 focus:bg-[#222] transition-all" />
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-4 top-4 w-5 h-5 text-neutral-500" />
                    <input type="email" placeholder="E-mail (Opcional)" value={contact.email} onChange={e => setContact({...contact, email: e.target.value})} className="w-full bg-[#1A1A1A] border border-white/5 rounded-xl pl-12 pr-4 py-4 text-sm text-white focus:outline-none focus:border-red-500 focus:bg-[#222] transition-all" />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Video className="w-6 h-6 text-red-400" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Muito prazer, {firstName}!</h2>
                  <p className="text-sm text-neutral-400">Qual tipo de colaboração você busca hoje?</p>
                </div>
                <div className="space-y-3">
                  <OptionCard selected={service === "Apenas Edição"} onClick={() => setService("Apenas Edição")} icon={ScissorsSquare} title="Apenas Edição" desc="Você envia o material, nós editamos." />
                  <OptionCard selected={service === "Captação + Edição"} onClick={() => setService("Captação + Edição")} icon={Camera} title="Captação + Edição" desc="Gravação in-loco e edição completa." />
                  <OptionCard selected={service === "Branding / Identidade"} onClick={() => setService("Branding / Identidade")} icon={Palette} title="Branding / Identidade" desc="Direção visual e posicionamento de marca." />
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold mb-2">Natureza da Captação</h2>
                  <p className="text-sm text-neutral-400">Como você define essa gravação?</p>
                </div>
                <div className="space-y-3">
                  <OptionCard selected={captacaoNatureza === "Conteúdo Institucional / Comercial / Drops"} onClick={() => {setCaptacaoNatureza("Conteúdo Institucional / Comercial / Drops"); setEventoDuracao(""); setInstitucionalEstrutura("");}} title="Conteúdo Institucional / Comercial / Drops" desc="Gravação em estúdio, escritório ou locação fixa." />
                  <OptionCard selected={captacaoNatureza === "Cobertura de Evento"} onClick={() => {setCaptacaoNatureza("Cobertura de Evento"); setEventoDuracao(""); setInstitucionalEstrutura("");}} title="Cobertura de Evento" desc="Data fixa, dinâmica ao vivo, aftermovie." />
                  <OptionCard selected={captacaoNatureza === "Clipe Musical / Fashion Film / Streetwear"} onClick={() => {setCaptacaoNatureza("Clipe Musical / Fashion Film / Streetwear"); setEventoDuracao(""); setInstitucionalEstrutura("");}} title="Clipe Musical / Fashion Film / Streetwear" desc="Foco estético extremo, múltiplas locações." />
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold mb-2">Detalhes da Logística</h2>
                  <p className="text-sm text-neutral-400">Precisamos entender o esforço de produção.</p>
                </div>
                
                {captacaoNatureza === "Cobertura de Evento" ? (
                  <div className="space-y-4">
                    <input type="text" placeholder="Data do Evento (DD/MM/AAAA)" required value={eventoData} onChange={e => setEventoData(e.target.value)} className="w-full bg-[#1A1A1A] border border-white/5 rounded-xl px-4 py-4 text-sm text-white focus:outline-none focus:border-red-500 transition-all" />
                    <input type="text" placeholder="Cidade / Estado / Locação" required value={eventoLocal} onChange={e => setEventoLocal(e.target.value)} className="w-full bg-[#1A1A1A] border border-white/5 rounded-xl px-4 py-4 text-sm text-white focus:outline-none focus:border-red-500 transition-all" />
                    <div className="pt-2">
                      <p className="text-xs text-neutral-500 uppercase tracking-widest mb-3">Duração da Cobertura</p>
                      <div className="space-y-2">
                        <OptionCard selected={eventoDuracao === "Meio Período (Até 4h)"} onClick={() => setEventoDuracao("Meio Período (Até 4h)")} title="Meio Período (Até 4h)" price={300} />
                        <OptionCard selected={eventoDuracao === "Diária Completa (Até 8h)"} onClick={() => setEventoDuracao("Diária Completa (Até 8h)")} title="Diária Completa (Até 8h)" price={600} />
                        <OptionCard selected={eventoDuracao === "Múltiplos Dias"} onClick={() => setEventoDuracao("Múltiplos Dias")} title="Múltiplos Dias / Imersão" price={450} />
                      </div>
                    </div>
                    {eventoDuracao === "Múltiplos Dias" && (
                      <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center justify-between">
                        <span className="text-red-200 text-sm">Quantos dias?</span>
                        <div className="flex items-center gap-3 bg-black/50 px-3 py-1 rounded-lg">
                          <button onClick={() => setEventoDias(Math.max(2, eventoDias - 1))} className="text-red-400 font-bold px-2">-</button>
                          <span className="font-bold">{eventoDias}</span>
                          <button onClick={() => setEventoDias(eventoDias + 1)} className="text-red-400 font-bold px-2">+</button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-xs text-neutral-500 uppercase tracking-widest mb-3">Qual a estrutura necessária?</p>
                    <OptionCard selected={institucionalEstrutura === "Cliente fornece local (Câmera/Luz por nossa conta)"} onClick={() => setInstitucionalEstrutura("Cliente fornece local (Câmera/Luz por nossa conta)")} title="Cliente fornece local" desc="Entramos apenas com o setup de Câmera/Lentes/Luz." price={600} />
                    <OptionCard selected={institucionalEstrutura === "Locar estúdio externo e direção do zero"} onClick={() => setInstitucionalEstrutura("Locar estúdio externo e direção do zero")} title="Estúdio Externo" desc="Precisamos locar um estúdio e fazer a direção criativa." price="Variável" />
                  </div>
                )}
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Palette className="w-6 h-6 text-red-400" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Entendendo a Marca</h2>
                  <p className="text-sm text-neutral-400">Conte um pouco sobre o projeto, {firstName}.</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-neutral-500 uppercase tracking-widest mb-2 block">O que sua marca faz?</label>
                    <textarea placeholder="Resumo breve do negócio..." rows={3} required value={brandingIdea} onChange={e => setBrandingIdea(e.target.value)} className="w-full bg-[#1A1A1A] border border-white/5 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-red-500 transition-all resize-none" />
                  </div>
                  <div>
                    <label className="text-xs text-neutral-500 uppercase tracking-widest mb-2 block">Qual a estética desejada?</label>
                    <input type="text" placeholder="Ex: Minimalista, agressivo, luxuoso..." required value={brandingAesthetics} onChange={e => setBrandingAesthetics(e.target.value)} className="w-full bg-[#1A1A1A] border border-white/5 rounded-xl px-4 py-4 text-sm text-white focus:outline-none focus:border-red-500 transition-all" />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div key="step5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold mb-2">Qual a plataforma de exibição?</h2>
                  <p className="text-sm text-neutral-400">Para onde vamos focar a edição?</p>
                </div>
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {availableCategories.map(cat => (
                    <OptionCard key={cat} selected={currentCategory === cat} onClick={() => { setCurrentCategory(cat); setCurrentStyle(""); }} title={cat} />
                  ))}
                </div>
              </motion.div>
            )}

            {step === 6 && (
              <motion.div key="step6" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold mb-2">Qual a pegada do vídeo?</h2>
                  <p className="text-sm text-neutral-400">Escolha o formato exato em {currentCategory}.</p>
                </div>
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {availableStyles.map(s => {
                    const price = pricingConfig.categories[currentCategory][s];
                    return (
                      <OptionCard key={s} selected={currentStyle === s} onClick={() => setCurrentStyle(s)} title={s} price={price} />
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 7 && (
              <motion.div key="step7" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6 text-center">
                <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-6 h-6 text-red-400" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Quantas unidades?</h2>
                <p className="text-sm text-neutral-400 mb-8">De {currentStyle}</p>
                
                <div className="flex justify-center items-center gap-6">
                  <button onClick={() => setCurrentQuantity(Math.max(1, currentQuantity - 1))} className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xl hover:bg-white/10 transition-colors">-</button>
                  <div className="text-5xl font-bold w-16 text-center text-red-50">{currentQuantity}</div>
                  <button onClick={() => setCurrentQuantity(currentQuantity + 1)} className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xl hover:bg-white/10 transition-colors">+</button>
                </div>
                
                <div className="mt-8 pt-6 border-t border-white/5 text-sm font-medium text-neutral-400 flex justify-center items-center gap-2">
                  <span>Subtotal deste formato:</span>
                  <span className="text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg">
                    {formatCurrency((pricingConfig.categories[currentCategory][currentStyle] || 0) * currentQuantity)}
                  </span>
                </div>
              </motion.div>
            )}

            {step === 8 && (
              <motion.div key="step8" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <ShoppingCart className="w-6 h-6 text-red-400" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Escopo Atual</h2>
                  <p className="text-sm text-neutral-400">Você já adicionou os seguintes itens:</p>
                </div>

                <div className="bg-black/30 border border-white/5 rounded-2xl p-4 space-y-3 mb-6">
                  {cart.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center pb-3 border-b border-white/5 last:border-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center text-xs font-bold text-red-100">{item.quantity}x</div>
                        <span className="text-sm text-neutral-200">{item.style}</span>
                      </div>
                      <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                  {capPrice > 0 && (
                    <div className="flex justify-between items-center pt-3 border-t border-white/5">
                      <span className="text-sm text-neutral-200">Logística de Captação</span>
                      <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">
                        {formatCurrency(capPrice)}
                      </span>
                    </div>
                  )}
                  {capPrice === -1 && (
                    <div className="flex justify-between items-center pt-3 border-t border-white/5">
                      <span className="text-sm text-neutral-200">Locação Estúdio Externo</span>
                      <span className="text-xs font-bold text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded-md">
                        A Combinar
                      </span>
                    </div>
                  )}
                </div>

                <div className="mb-6 p-4 rounded-xl border border-white/5 bg-white/5 flex items-center justify-between cursor-pointer hover:bg-white/10 transition-all" onClick={() => setIsRecurring(!isRecurring)}>
                  <div className="flex flex-col">
                    <span className="font-bold text-red-200">Contrato Recorrente (30% OFF)</span>
                    <span className="text-xs text-neutral-400">O projeto exige entregas fixas mensais?</span>
                  </div>
                  <div className={`w-12 h-6 rounded-full flex items-center px-1 transition-all ${isRecurring ? "bg-red-500 justify-end" : "bg-neutral-600 justify-start"}`}>
                    <div className="w-4 h-4 rounded-full bg-white" />
                  </div>
                </div>

                <div className="space-y-3">
                  <button onClick={() => setStep(5)} className="w-full py-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white font-semibold transition-all flex items-center justify-center gap-2">
                    <Plus className="w-5 h-5" /> Adicionar outro formato
                  </button>
                  <button onClick={submitForm} disabled={loading} className="w-full py-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold transition-all flex items-center justify-center shadow-[0_0_20px_rgba(239,68,68,0.3)] disabled:opacity-50">
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Finalizar Diagnóstico"}
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 9: SUCESSO */}
            {step === 9 && service === "Apenas Edição" && (
              <motion.div key="success-a" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="w-16 h-16 bg-red-500/20 text-red-400 rounded-2xl flex items-center justify-center mb-6">
                  <ScissorsSquare className="w-8 h-8" />
                </div>
                <h1 className="text-2xl md:text-3xl font-bold leading-tight">Diagnóstico Concluído! Seu ecossistema de edição está pronto. 🚀</h1>
                <p className="text-neutral-300 leading-relaxed text-sm md:text-base">
                  Olá, <strong className="text-white">{firstName}</strong>. Com base no formato e volume que você selecionou, nossa ilha de edição já calculou a estrutura técnica necessária para o seu projeto.
                </p>
                <div className="bg-black/40 border border-white/5 rounded-2xl p-5 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-400">💰 Investimento {isRecurring && <span className="text-xs bg-red-500/20 text-red-300 px-2 py-0.5 rounded-full ml-2">-30%</span>}</span>
                    <span className="font-bold text-lg text-emerald-400">{totalPriceFormatted}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-400">⏱️ Entrega</span>
                    <span className="text-white">Até 3 a 5 dias úteis</span>
                  </div>
                </div>
                <div className="mt-8 border-t border-white/10 pt-6 text-sm text-neutral-300 leading-relaxed">
                  <strong className="text-red-400 block mb-2 uppercase tracking-wider text-xs">Próximo Passo</strong>
                  {contact.email ? (
                    <>Iremos enviar para o seu e-mail (<strong className="text-white">{contact.email}</strong>) o link exclusivo do nosso Calendly para agendarmos uma call rápida. E o diretor te chamará no WhatsApp!</>
                  ) : (
                    <>Nosso diretor audiovisual vai te chamar diretamente no WhatsApp (<strong className="text-white">{contact.whatsapp}</strong>) para agendarmos uma call rápida de 15 minutos e validarmos o projeto!</>
                  )}
                </div>
              </motion.div>
            )}

            {step === 9 && service === "Captação + Edição" && (
              <motion.div key="success-b" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="w-16 h-16 bg-red-500/20 text-red-400 rounded-2xl flex items-center justify-center mb-6">
                  <Camera className="w-8 h-8" />
                </div>
                <h1 className="text-2xl md:text-3xl font-bold leading-tight">Tudo pronto para a Produção Cinemática! 🎬</h1>
                <p className="text-neutral-300 leading-relaxed text-sm md:text-base">
                  Perfeito, <strong className="text-white">{firstName}</strong>! Analisamos a complexidade logística e o pacote de edição. Para alocar nossa estrutura premium de filmagem e pós-produção, este é o pré-orçamento:
                </p>
                <div className="bg-black/40 border border-white/5 rounded-2xl p-5 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-400">💰 Investimento {isRecurring && <span className="text-xs bg-red-500/20 text-red-300 px-2 py-0.5 rounded-full ml-2">-30%</span>}</span>
                    <span className="font-bold text-lg text-emerald-400">{totalPriceFormatted}</span>
                  </div>
                  {captacaoNatureza === "Cobertura de Evento" && (
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-400">🗓️ Data do Evento</span>
                      <span className="text-white">{eventoData}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-400">⏱️ Primeiro Corte</span>
                    <span className="text-white">7 a 10 dias úteis</span>
                  </div>
                </div>
                {capPrice === -1 && (
                  <p className="text-yellow-500/80 text-xs leading-relaxed">
                    * Os custos de locação de Estúdio Externo não estão na conta acima e serão combinados após a reunião.
                  </p>
                )}
                <div className="mt-6 border-t border-white/10 pt-6 text-sm text-neutral-300 leading-relaxed">
                  <strong className="text-red-400 block mb-2 uppercase tracking-wider text-xs">Próximo Passo</strong>
                  Como projetos com captação física dependem de logística, nosso diretor audiovisual vai te chamar diretamente no WhatsApp (<strong className="text-white">{contact.whatsapp}</strong>) nas próximas 4 horas para fecharmos o cronograma.
                </div>
              </motion.div>
            )}

            {step === 9 && service === "Branding / Identidade" && (
              <motion.div key="success-c" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="w-16 h-16 bg-red-500/20 text-red-400 rounded-2xl flex items-center justify-center mb-6">
                  <Palette className="w-8 h-8" />
                </div>
                <h1 className="text-2xl md:text-3xl font-bold leading-tight">O DNA Visual da sua marca será mapeado. 🎨</h1>
                <p className="text-neutral-300 leading-relaxed text-sm md:text-base">
                  Sensacional, <strong className="text-white">{firstName}</strong>. Recebemos o seu briefing preliminar. Projetos de Branding e Identidade são únicos e altamente autorais.
                </p>
                <div className="bg-black/40 border border-white/5 rounded-2xl p-5 space-y-3">
                  <p className="text-sm text-neutral-300 leading-relaxed text-center">
                    Por ser um escopo 100% personalizado, não existe "tabela fixa". Nosso diretor de arte vai avaliar as respostas que você enviou e <strong>montar uma proposta sob medida, sem custos ocultos</strong>.
                  </p>
                </div>
                <div className="mt-8 border-t border-white/10 pt-6 text-sm text-neutral-300 leading-relaxed">
                  <strong className="text-red-400 block mb-2 uppercase tracking-wider text-xs">Próximo Passo</strong>
                  Nossa equipe já começou a avaliar sua necessidade estética. Em até 24 horas, te chamaremos no WhatsApp (<strong className="text-white">{contact.whatsapp}</strong>) para um papo de alinhamento e apresentação comercial!
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Navigation Buttons */}
        {step > 0 && step < 8 && step !== 4 && (
          <div className="mt-8 flex items-center justify-between pt-4 border-t border-white/5">
            <button onClick={handlePrev} className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/10 text-sm font-medium text-neutral-400 hover:text-white hover:bg-white/5 transition-all">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </button>
            <button onClick={handleNext} disabled={!canProceed()} className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-red-600 text-white text-sm font-bold hover:bg-red-500 transition-all disabled:opacity-50 shadow-[0_0_15px_rgba(239,68,68,0.3)]">
              Avançar <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
        
        {step === 4 && (
          <div className="mt-8 flex items-center justify-between pt-4 border-t border-white/5">
            <button onClick={handlePrev} className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/10 text-sm font-medium text-neutral-400 hover:text-white hover:bg-white/5 transition-all">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </button>
            <button onClick={handleNext} disabled={!canProceed() || loading} className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-red-600 text-white text-sm font-bold hover:bg-red-500 transition-all disabled:opacity-50 shadow-[0_0_15px_rgba(239,68,68,0.3)]">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Finalizar Briefing"}
            </button>
          </div>
        )}

        {step === 0 && (
          <div className="mt-8 flex justify-end pt-4 border-t border-white/5">
            <button onClick={handleNext} disabled={!canProceed()} className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-red-600 text-white text-sm font-bold hover:bg-red-500 transition-all disabled:opacity-50 shadow-[0_0_15px_rgba(239,68,68,0.3)]">
              Começar Diagnóstico <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
