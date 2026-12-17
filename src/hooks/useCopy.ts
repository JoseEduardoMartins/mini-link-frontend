import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

/** Copia para a área de transferência e marca "copiado" por 2 s. */
export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(async (text: string, message = 'Link copiado.') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      toast.success(message);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error('Não foi possível copiar. Selecione o link e copie manualmente.');
    }
  }, []);

  return { copy, copied };
}
