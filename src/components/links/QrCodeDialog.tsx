import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { getApiErrorMessage } from '@/services/api';
import { linkService } from '@/services/link.service';
import type { QrSettings, ShortLink } from '@/types';
import { downloadBlob } from '@/utils/download';
import { prettyUrl } from '@/utils/format';

type Style = Omit<QrSettings, 'urlId'>;

export function QrCodeDialog({
  link,
  onOpenChange,
}: {
  link: ShortLink | null;
  onOpenChange: (_open: boolean) => void;
}) {
  const id = link?.id;
  const queryClient = useQueryClient();
  const settings = useQuery({
    queryKey: ['qr-settings', id],
    queryFn: () => linkService.qrSettings(id!),
    enabled: !!id,
  });
  const [style, setStyle] = useState<Style | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (settings.data) {
      const { fgColor, bgColor, size, margin } = settings.data;
      setStyle({ fgColor, bgColor, size, margin });
    }
  }, [settings.data]);

  // Prévia gerada pelo servidor (a mesma imagem do download).
  useEffect(() => {
    if (!id) return;
    let url: string | null = null;
    let active = true;
    linkService
      .qrImage(id, 'svg')
      .then((blob) => {
        if (!active) return;
        url = URL.createObjectURL(blob);
        setPreview(url);
      })
      .catch(() => active && setPreview(null));
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, version]);

  const save = useMutation({
    mutationFn: (next: Style) => linkService.saveQrSettings(id!, next),
    onSuccess: (saved) => {
      queryClient.setQueryData(['qr-settings', id], saved);
      setVersion((v) => v + 1);
      toast.success('Estilo do QR Code salvo.');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const download = async (format: 'png' | 'svg') => {
    try {
      downloadBlob(await linkService.qrImage(id!, format), `mini-link-${link!.code}.${format}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const dirty =
    !!style &&
    !!settings.data &&
    (['fgColor', 'bgColor', 'size', 'margin'] as const).some((k) => style[k] !== settings.data![k]);

  return (
    <Dialog open={!!link} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>QR Code</DialogTitle>
          <DialogDescription>
            Aponta para <span className="font-mono text-foreground">{link && prettyUrl(link.shortUrl)}</span>. Se
            você editar o destino do link, o QR impresso continua valendo.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 sm:grid-cols-[1fr_15rem]">
          <div className="flex aspect-square items-center justify-center rounded-lg border bg-muted/40 p-4">
            {preview ? (
              <img src={preview} alt={`QR Code de ${link?.shortUrl}`} className="h-full w-full object-contain" />
            ) : (
              <Spinner />
            )}
          </div>

          <div className="space-y-4">
            {style ? (
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  save.mutate(style);
                }}
              >
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="qr-fg">Cor do código</Label>
                    <Input
                      id="qr-fg"
                      type="color"
                      className="h-10 p-1"
                      value={style.fgColor}
                      onChange={(e) => setStyle({ ...style, fgColor: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="qr-bg">Fundo</Label>
                    <Input
                      id="qr-bg"
                      type="color"
                      className="h-10 p-1"
                      value={style.bgColor}
                      onChange={(e) => setStyle({ ...style, bgColor: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="qr-size">Tamanho do PNG: {style.size} px</Label>
                  <input
                    id="qr-size"
                    type="range"
                    min={128}
                    max={2048}
                    step={64}
                    className="w-full accent-[hsl(var(--primary))]"
                    value={style.size}
                    onChange={(e) => setStyle({ ...style, size: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="qr-margin">Margem: {style.margin}</Label>
                  <input
                    id="qr-margin"
                    type="range"
                    min={0}
                    max={10}
                    className="w-full accent-[hsl(var(--primary))]"
                    value={style.margin}
                    onChange={(e) => setStyle({ ...style, margin: Number(e.target.value) })}
                  />
                </div>
                <Button type="submit" variant="outline" className="w-full" disabled={!dirty || save.isPending}>
                  {save.isPending ? 'Salvando…' : 'Salvar estilo'}
                </Button>
              </form>
            ) : (
              <Spinner />
            )}
            <div className="grid grid-cols-2 gap-2 border-t pt-4">
              <Button onClick={() => download('png')} disabled={dirty}>
                <Download /> PNG
              </Button>
              <Button variant="secondary" onClick={() => download('svg')} disabled={dirty}>
                <Download /> SVG
              </Button>
            </div>
            {dirty && <p className="text-xs text-muted-foreground">Salve o estilo para baixar com as novas cores.</p>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
