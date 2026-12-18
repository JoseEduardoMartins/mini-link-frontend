import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

/** Pede o motivo antes de bloquear (o dono vê esse texto no detalhe do link). */
export function BlockLinkDialog({
  target,
  pending,
  onConfirm,
  onClose,
}: {
  target: string | null;
  pending: boolean;
  onConfirm: (_reason: string | null) => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState('');
  useEffect(() => {
    if (target) setReason('');
  }, [target]);

  return (
    <Dialog open={!!target} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Bloquear {target}?</DialogTitle>
          <DialogDescription>
            Quem abrir o link cai numa página avisando que ele foi bloqueado. Dá para desbloquear depois.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label htmlFor="block-reason">Motivo (o dono do link vê)</Label>
          <Textarea id="block-reason" rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Ex.: página de phishing de banco" />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button variant="destructive" disabled={pending} onClick={() => onConfirm(reason.trim() || null)}>
            Bloquear link
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
