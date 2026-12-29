import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { TemporaryPassword } from "./types";

interface TemporaryPasswordDialogProps {
  result: TemporaryPassword;
  mode: "created" | "reset";
  onClose: () => void;
}

export function TemporaryPasswordDialog({ result, mode, onClose }: TemporaryPasswordDialogProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copyPassword() {
    try {
      await navigator.clipboard.writeText(result.temporaryPassword);
      setCopied(true);
    } catch {
    }
  }

  return (
    <Dialog
      open
      onOpenChange={() => {
      }}
    >
      <DialogContent className="sm:max-w-[480px]" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>
            {mode === "created" ? "Utilizador criado" : "Palavra-passe redefinida"}
          </DialogTitle>
          <DialogDescription>
            Entregue esta palavra-passe temporária a {result.user.name}. Só é mostrada uma vez.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-100 px-4 py-3">
          <span className="select-all font-mono text-xl font-semibold tracking-wider text-slate-900">
            {result.temporaryPassword}
          </span>
          <Button type="button" variant="outline" size="sm" onClick={copyPassword}>
            {copied ? "Copiado!" : "Copiar"}
          </Button>
        </div>

        <p className="rounded-md border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800">
          No primeiro acesso, a pessoa terá de escolher uma palavra-passe nova.
        </p>

        <DialogFooter>
          <Button type="button" onClick={onClose}>
            Concluído
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}