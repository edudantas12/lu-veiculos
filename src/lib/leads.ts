/**
 * Registro de leads no Supabase, SEM nunca atrapalhar o cliente.
 *
 * - O envio começa no toque e o WhatsApp abre na mesma hora, sem esperar resposta
 *   (navegadores — principalmente o do Instagram — bloqueiam janelas abertas depois de uma espera).
 * - "keepalive" garante que o envio termina mesmo se a página for trocada pelo WhatsApp.
 * - Qualquer erro (sem internet, banco fora do ar, dado inválido) é ignorado em silêncio.
 * - Sem o Supabase configurado, não faz nada.
 */
import { validarLead, type LeadNovo } from './esquemas/lead';

const URL_SUPABASE = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const CHAVE_PUBLICA = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;

export function registrarLead(lead: LeadNovo): void {
  try {
    if (!URL_SUPABASE || !CHAVE_PUBLICA) return;
    const validado = validarLead({ ...lead, origem: lead.origem ?? origemAtual() });
    if (!validado) {
      console.warn('[lead] dados inválidos, não registrado');
      return;
    }
    fetch(`${URL_SUPABASE}/rest/v1/leads`, {
      method: 'POST',
      keepalive: true,
      headers: {
        apikey: CHAVE_PUBLICA,
        Authorization: `Bearer ${CHAVE_PUBLICA}`,
        'Content-Type': 'application/json',
        // O visitante não pode ler leads, então pedimos para o banco não devolver a linha
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(validado),
    }).catch(() => {});
  } catch {
    // nunca impedir o WhatsApp de abrir
  }
}

function origemAtual(): string {
  return `${location.pathname}${location.search}`.slice(0, 200);
}

/**
 * Liga o registro aos links "Tenho interesse": qualquer <a data-lead-veiculo="..."> registra um lead
 * de interesse ao ser tocado. Funciona mesmo antes do React carregar.
 */
export function ligarLinksDeInteresse(): void {
  document.addEventListener(
    'click',
    (e) => {
      const alvo = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[data-lead-veiculo]');
      if (!alvo) return;
      const d = alvo.dataset;
      registrarLead({
        tipo: 'interesse_veiculo',
        veiculo_id: d.leadVeiculoId || null,
        veiculo_descricao: d.leadVeiculo,
        dados: { referencia: d.leadRef ?? '', botao: d.lead ?? '' },
      });
    },
    { capture: true },
  );
}
