/**
 * Estado do pop-up da newsletter na homepage (components/NewsletterPopup.tsx).
 * Fica num módulo à parte porque o pop-up da i-Run também o consulta, para os
 * dois nunca aparecerem juntos. Só pode ser usado no browser.
 */

const CHAVE_SUBSCRITO = 'newsletter-subscrito'
const CHAVE_FECHADO_EM = 'newsletter-popup-fechado-em'
const CHAVE_SESSAO = 'newsletter-popup-sessao'

/** Dias sem voltar a mostrar o pop-up a quem o fechou sem subscrever. */
const DIAS_DE_PAUSA = 7

/** true se o visitante ainda não subscreveu nem viu o pop-up nos últimos DIAS_DE_PAUSA dias. */
export function podeMostrarPopupNewsletter(agora: number = Date.now()): boolean {
  try {
    if (localStorage.getItem(CHAVE_SUBSCRITO) === '1') return false
    const fechadoEm = Number(localStorage.getItem(CHAVE_FECHADO_EM) ?? 0)
    return agora - fechadoEm >= DIAS_DE_PAUSA * 24 * 60 * 60 * 1000
  } catch {
    return false // sem armazenamento abriria em todas as visitas: não abre
  }
}

/** true se o pop-up já apareceu neste separador. */
export function popupNewsletterVistoNaSessao(): boolean {
  try {
    return sessionStorage.getItem(CHAVE_SESSAO) === '1'
  } catch {
    return false
  }
}

/** Regista que o pop-up foi mostrado: começa a contar a pausa. */
export function marcarPopupNewsletterVisto(): void {
  try {
    localStorage.setItem(CHAVE_FECHADO_EM, String(Date.now()))
    sessionStorage.setItem(CHAVE_SESSAO, '1')
  } catch {
    /* ignora */
  }
}

/** Chamado por qualquer formulário da newsletter: quem já subscreveu não volta a ver o pop-up. */
export function marcarNewsletterSubscrita(): void {
  try {
    localStorage.setItem(CHAVE_SUBSCRITO, '1')
  } catch {
    /* ignora */
  }
}
