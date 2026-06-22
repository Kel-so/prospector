import { NextResponse } from 'next/server';
import { Resend } from 'resend';

// Verifica se a chave existe
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const lead = await request.json();

    const formatCurrency = (value: number) => {
      if (!value && value !== 0) return "R$ 0,00";
      return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    // 1. Montar E-mail Interno (Para Kelson)
    let internalHtml = `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; border: 1px solid #eaeaea; border-radius: 10px;">
        <h2 style="color: #2563eb;">🚨 Novo Lead Quente Capturado!</h2>
        <p>Você acabou de receber uma nova cotação através do Prospector.</p>
        
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
          <p><strong>Nome:</strong> ${lead.name}</p>
          <p><strong>WhatsApp:</strong> ${lead.whatsapp}</p>
          ${lead.email ? `<p><strong>E-mail:</strong> ${lead.email}</p>` : ''}
          <p><strong>Serviço:</strong> ${lead.service || lead.format}</p>
          ${lead.priceEstimate ? `<p><strong>Orçamento Final:</strong> ${formatCurrency(lead.priceEstimate)}</p>` : ''}
          ${lead.isRecurring ? `<p style="color: #2563eb; font-weight: bold;">🔄 Cliente solicitou Contrato Recorrente!</p>` : ''}
        </div>
        
        <a href="https://wa.me/55${lead.whatsapp.replace(/\D/g, '')}" style="background-color: #2563eb; color: white; padding: 12px 20px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
          Chamar no WhatsApp
        </a>
      </div>
    `;

    // Disparar para o Kelson
    const adminEmailPromise = resend.emails.send({
      from: 'Prospector CRM <onboarding@resend.dev>',
      to: 'kelson.felp@gmail.com',
      subject: `🚨 Novo Lead: ${lead.name} - ${lead.service || 'Interesse'}`,
      html: internalHtml,
    });

    // 2. Montar E-mail Externo (Para o Lead, se houver e-mail)
    let leadEmailPromise = null;
    
    if (lead.email) {
      let leadHtml = `
        <div style="font-family: Arial, sans-serif; padding: 30px; color: #333; max-width: 600px; background-color: #111; color: #fff; border-radius: 10px;">
          <h2 style="color: #ef4444; font-size: 24px;">Diagnóstico Concluído, ${lead.name.split(' ')[0]}!</h2>
          <p style="font-size: 16px; line-height: 1.6; color: #cbd5e1;">
            Recebemos a sua configuração de <strong>${lead.service || 'Projeto'}</strong>. 
            Nossa equipe técnica já está analisando as suas necessidades para montar a estrutura perfeita para você.
          </p>
          <p style="font-size: 16px; line-height: 1.6; color: #cbd5e1;">
            O próximo passo é alinharmos rapidamente a parte criativa e as suas expectativas.
          </p>
          <a href="https://wa.me/5511999999999" style="background-color: #ef4444; color: white; padding: 14px 24px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold; margin-top: 10px;">
            Falar com a Equipe
          </a>
          <p style="margin-top: 30px; font-size: 12px; color: #64748b;">
            Se você não solicitou este contato, pode ignorar este e-mail.
          </p>
        </div>
      `;

      // Nota: Enquanto o domínio não estiver verificado no Resend, enviar para e-mails que não sejam
      // o próprio kelson.felp@gmail.com pode falhar silenciosamente ou dar erro (devido ao limite da conta grátis sem domínio).
      leadEmailPromise = resend.emails.send({
        from: 'Equipe de Audiovisual <onboarding@resend.dev>',
        to: lead.email,
        subject: `Seu Diagnóstico está Pronto! 🚀`,
        html: leadHtml,
      });
    }

    // Aguarda todos os disparos terminarem
    const results = await Promise.all([adminEmailPromise, leadEmailPromise].filter(Boolean));

    return NextResponse.json({ success: true, results });

  } catch (error: any) {
    console.error("Erro ao enviar e-mail:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
