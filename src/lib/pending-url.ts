/**
 * URL colada na landing antes do login: guardada na sessão e usada para
 * abrir o formulário de novo link já preenchido depois de entrar.
 */
const KEY = 'mini-link.pendingUrl';

export const pendingUrl = {
  set(url: string) {
    sessionStorage.setItem(KEY, url);
  },
  take(): string | null {
    const url = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return url;
  },
};
