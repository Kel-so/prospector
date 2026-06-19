"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, onSnapshot } from "firebase/firestore";
import { User, DollarSign, MessageSquare, Camera, Mail, LayoutDashboard, Radar, X, Video, Palette, Scissors, FileText, Calendar, MapPin, Building, Repeat } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function LeadsDashboard() {
  const [leads, setLeads] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"inbound" | "outbound">("inbound");
  const [selectedLead, setSelectedLead] = useState<any | null>(null);

  useEffect(() => {
    const q = query(collection(db, "leads"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })).sort((a: any, b: any) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
      setLeads(data);
    });

    return () => unsubscribe();
  }, []);

  const filteredLeads = leads.filter(lead => {
    const source = lead.source || "inbound";
    return source === activeTab;
  });

  const getContactLink = (lead: any) => {
    if (lead.whatsapp) return `https://wa.me/55${lead.whatsapp.replace(/\D/g, '')}`;
    if (lead.instagram) return `https://instagram.com/${lead.instagram.replace('@', '')}`;
    if (lead.email) return `mailto:${lead.email}`;
    return "#";
  };

  const getContactLabel = (lead: any) => {
    if (lead.whatsapp) return "Chamar no WhatsApp";
    if (lead.instagram) return "Chamar no Instagram";
    if (lead.email) return "Enviar E-mail";
    return "Contatar";
  };

  const formatCurrency = (value: number) => {
    if (!value && value !== 0) return "R$ 0,00";
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const LeadModal = ({ lead, onClose }: { lead: any, onClose: () => void }) => {
    if (!lead) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-[#111] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar flex flex-col shadow-2xl relative"
        >
          {/* Header */}
          <div className="sticky top-0 bg-[#111]/90 backdrop-blur-md border-b border-white/5 p-6 flex justify-between items-center z-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-500/20 text-blue-400 rounded-full flex items-center justify-center">
                <User className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{lead.name}</h2>
                <div className="flex items-center gap-3 text-sm text-neutral-400 mt-1">
                  <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {lead.whatsapp}</span>
                  {lead.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {lead.email}</span>}
                </div>
              </div>
            </div>
            <button onClick={onClose} className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-full flex items-center justify-center transition-colors">
              <X className="w-5 h-5 text-neutral-400" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-6">
            
            {/* Service Type */}
            <div>
              <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">Serviço Buscado</h3>
              <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-center gap-3">
                {lead.service === "Apenas Edição" && <Scissors className="w-5 h-5 text-blue-400" />}
                {lead.service === "Captação + Edição" && <Camera className="w-5 h-5 text-blue-400" />}
                {lead.service === "Branding / Identidade" && <Palette className="w-5 h-5 text-blue-400" />}
                <span className="text-white font-medium text-lg">{lead.service || lead.format || "Não especificado"}</span>
              </div>
            </div>

            {/* Captação Logic */}
            {lead.service === "Captação + Edição" && lead.captacao && (
              <div>
                <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">Logística de Captação</h3>
                <div className="bg-black/30 border border-white/5 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Natureza</span>
                    <span className="text-white">{lead.captacao.captacaoNatureza}</span>
                  </div>
                  {lead.captacao.captacaoNatureza === "Cobertura de Evento" && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-neutral-400 flex items-center gap-1"><Calendar className="w-4 h-4"/> Data</span>
                        <span className="text-white">{lead.captacao.eventoData}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-400 flex items-center gap-1"><MapPin className="w-4 h-4"/> Local</span>
                        <span className="text-white">{lead.captacao.eventoLocal}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-400 flex items-center gap-1"><Video className="w-4 h-4"/> Duração</span>
                        <span className="text-white">{lead.captacao.eventoDuracao} {lead.captacao.eventoDuracao === "Múltiplos Dias" && `(${lead.captacao.eventoDias} dias)`}</span>
                      </div>
                    </>
                  )}
                  {lead.captacao.captacaoNatureza !== "Cobertura de Evento" && (
                    <div className="flex justify-between">
                      <span className="text-neutral-400 flex items-center gap-1"><Building className="w-4 h-4"/> Estrutura</span>
                      <span className="text-white text-right max-w-[250px]">{lead.captacao.institucionalEstrutura}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Branding Logic */}
            {lead.service === "Branding / Identidade" && lead.branding && (
              <div>
                <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">Briefing da Marca</h3>
                <div className="bg-black/30 border border-white/5 rounded-xl p-4 space-y-4">
                  <div>
                    <span className="text-neutral-400 block mb-1">O que a marca faz:</span>
                    <p className="text-white bg-white/5 p-3 rounded-lg text-sm leading-relaxed">{lead.branding.brandingIdea}</p>
                  </div>
                  <div>
                    <span className="text-neutral-400 block mb-1">Estética desejada:</span>
                    <p className="text-white bg-white/5 p-3 rounded-lg text-sm leading-relaxed">{lead.branding.brandingAesthetics}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Carrinho / Itens (For Edição & Captação) */}
            {lead.items && lead.items.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">Pacote de Vídeos</h3>
                <div className="bg-black/30 border border-white/5 rounded-xl p-4 space-y-3">
                  {lead.items.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center pb-3 border-b border-white/5 last:border-0 last:pb-0">
                      <div className="flex flex-col">
                        <span className="text-white font-medium">{item.style}</span>
                        <span className="text-neutral-500 text-xs">{item.category}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-neutral-400">{item.quantity}x</span>
                        <span className="text-sm font-bold text-blue-400">{formatCurrency(item.unitPrice * item.quantity)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Financial Summary */}
            <div>
              <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">Financeiro</h3>
              <div className="bg-black/40 border border-white/10 rounded-xl p-5">
                {lead.service === "Branding / Identidade" ? (
                  <div className="text-center text-neutral-400 text-sm">
                    Preço Oculto / Variável.<br/>Alinhar diretamente com o cliente na Call.
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-neutral-400">Total Calculado Pelo Sistema</span>
                      <span className="text-xl font-bold text-blue-400">{formatCurrency(lead.priceEstimate)}</span>
                    </div>
                    {lead.isRecurring && (
                      <div className="flex items-center gap-2 mt-3 bg-blue-500/10 text-blue-400 px-3 py-2 rounded-lg text-sm font-medium">
                        <Repeat className="w-4 h-4" />
                        Cliente solicitou Contrato Recorrente Mensal (30% OFF aplicado no valor acima).
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

          </div>

          {/* Footer CTA */}
          <div className="p-6 border-t border-white/5 bg-[#111] sticky bottom-0">
            <a
              href={getContactLink(lead)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 rounded-xl font-bold transition-all bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-5 h-5" /> Iniciar Conversa
            </a>
          </div>

        </motion.div>
      </div>
    );
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Painel CRM</h1>
          <p className="text-neutral-400">Gerencie todos os seus contatos e clientes em potencial.</p>
        </div>
        
        <div className="flex bg-neutral-900 rounded-xl p-1 border border-neutral-800">
          <button
            onClick={() => setActiveTab("inbound")}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-all ${
              activeTab === "inbound" ? "bg-blue-600/20 text-blue-500" : "text-neutral-400 hover:text-white"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Inbound (Site)
          </button>
          <button
            onClick={() => setActiveTab("outbound")}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-all ${
              activeTab === "outbound" ? "bg-emerald-600/20 text-emerald-500" : "text-neutral-400 hover:text-white"
            }`}
          >
            <Radar className="w-4 h-4" />
            Outbound (Frios)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredLeads.map((lead) => (
          <div key={lead.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 hover:border-blue-500/50 transition-colors flex flex-col relative group">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${activeTab === "inbound" ? "bg-blue-500/20" : "bg-emerald-500/20"}`}>
                  <User className={`w-5 h-5 ${activeTab === "inbound" ? "text-blue-400" : "text-emerald-400"}`} />
                </div>
                <div>
                  <h3 className="text-white font-semibold line-clamp-1">{lead.name}</h3>
                  <div className="flex gap-2">
                    {lead.whatsapp && <p className="text-xs text-neutral-400 flex items-center gap-1"><MessageSquare className="w-3 h-3" /> WhatsApp</p>}
                    {lead.email && <p className="text-xs text-neutral-400 flex items-center gap-1"><Mail className="w-3 h-3" /> E-mail</p>}
                  </div>
                </div>
              </div>
              <span className={`px-2 py-1 text-xs font-medium rounded-md border ${
                activeTab === "inbound" ? "bg-blue-500/20 text-blue-400 border-blue-500/20" : "bg-emerald-500/20 text-emerald-400 border-emerald-500/20"
              }`}>
                {activeTab === "inbound" ? "Quente" : "Frio"}
              </span>
            </div>

            {activeTab === "inbound" ? (
              <div className="space-y-3 mb-6 flex-1">
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-400">Serviço:</span>
                  <span className="text-white font-medium">{lead.service || lead.format || "N/A"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-400">Escopo:</span>
                  <span className="text-white">
                    {lead.service === "Branding / Identidade" ? "Projeto Visual" : 
                     (lead.items && lead.items.length > 0 ? `${lead.items.length} pacote(s)` : (lead.pace || "N/A"))}
                  </span>
                </div>
                <div className="flex justify-between text-sm items-center pt-2 border-t border-neutral-800">
                  <span className="text-neutral-400 flex items-center gap-1"><DollarSign className="w-4 h-4"/> Orçamento:</span>
                  <span className="text-blue-400 font-bold">
                    {lead.service === "Branding / Identidade" ? "A Combinar" : formatCurrency(lead.priceEstimate)}
                  </span>
                </div>
                {lead.isRecurring && (
                  <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-blue-400 font-bold bg-blue-500/10 px-2 py-1 rounded-md w-max mt-1">
                    <Repeat className="w-3 h-3" /> Contrato Recorrente
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3 mb-6 flex-1">
                <div className="flex flex-col text-sm">
                  <span className="text-neutral-400">Categoria:</span>
                  <span className="text-white">{lead.category || "N/A"}</span>
                </div>
                {lead.instagram && (
                  <div className="flex justify-between text-sm items-center pt-2 border-t border-neutral-800">
                    <span className="text-neutral-400 flex items-center gap-1"><Camera className="w-4 h-4"/> @{lead.instagram.replace('@', '')}</span>
                  </div>
                )}
                {lead.email && (
                  <div className="flex justify-between text-sm items-center pt-2 border-t border-neutral-800">
                    <span className="text-neutral-400 flex items-center gap-1"><Mail className="w-4 h-4"/> {lead.email}</span>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2 mt-auto">
              {activeTab === "inbound" && (
                <button
                  onClick={() => setSelectedLead(lead)}
                  className="flex-1 py-3 rounded-xl font-medium transition-colors bg-white/5 hover:bg-white/10 text-white text-sm"
                >
                  Ver Detalhes
                </button>
              )}
              <a
                href={getContactLink(lead)}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex-1 flex items-center justify-center py-3 rounded-xl font-medium transition-colors text-sm ${
                  activeTab === "inbound" ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-emerald-600 hover:bg-emerald-700 text-white"
                }`}
              >
                {getContactLabel(lead)}
              </a>
            </div>
          </div>
        ))}

        {filteredLeads.length === 0 && (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-neutral-800 rounded-3xl">
            <p className="text-neutral-400">
              {activeTab === "inbound" 
                ? "Nenhum lead recebido pelo site ainda." 
                : "Você ainda não adicionou nenhum lead frio no Gerador de Leads."}
            </p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedLead && (
          <LeadModal lead={selectedLead} onClose={() => setSelectedLead(null)} />
        )}
      </AnimatePresence>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(59, 130, 246, 0.3);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(59, 130, 246, 0.5);
        }
      `}</style>
    </div>
  );
}
