import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { t } from "@/lib/i18n";

interface ShortcutEntry {
  keys: string[];
  label: string;
}

interface ShortcutSection {
  title: string;
  shortcuts: ShortcutEntry[];
}

const sections: ShortcutSection[] = [
  {
    title: "Caixa de Entrada",
    shortcuts: [
      { keys: ["j"], label: "Mover para baixo" },
      { keys: ["k"], label: "Mover para cima" },
      { keys: ["Enter"], label: "Abrir item selecionado" },
      { keys: ["a"], label: "Arquivar item" },
      { keys: ["y"], label: "Arquivar item" },
      { keys: ["r"], label: "Marcar como lida" },
      { keys: ["U"], label: "Marcar como não lida" },
    ],
  },
  {
    title: "Detalhe da tarefa",
    shortcuts: [
      { keys: ["y"], label: "Arquivar rapidamente de volta à caixa de entrada" },
      { keys: ["g", "i"], label: "Ir para caixa de entrada" },
      { keys: ["g", "c"], label: "Focar no compositor de comentários" },
    ],
  },
  {
    title: "Global",
    shortcuts: [
      { keys: ["/"], label: "Buscar na página atual ou busca rápida" },
      { keys: ["c"], label: "Nova tarefa" },
      { keys: ["["], label: "Alternar barra lateral" },
      { keys: ["]"], label: "Alternar painel" },
      { keys: ["?"], label: "Mostrar atalhos de teclado" },
    ],
  },
];

function KeyCap({ children }: { children: string }) {
  return (
    <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded border border-border bg-muted px-1.5 font-mono text-xs font-medium text-foreground shadow-[0_1px_0_1px_hsl(var(--border))]">
      {children}
    </kbd>
  );
}

export function KeyboardShortcutsCheatsheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md gap-0 p-0 overflow-hidden" showCloseButton={false}>
        <DialogHeader className="px-5 pt-5 pb-3">
          <DialogTitle className="text-base">Atalhos de teclado</DialogTitle>
        </DialogHeader>
        <div className="divide-y divide-border border-t border-border">
          {sections.map((section) => (
            <div key={section.title} className="px-5 py-3">
              <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {section.title}
              </h3>
              <div className="space-y-1.5">
                {section.shortcuts.map((shortcut) => (
                  <div
                    key={shortcut.label + shortcut.keys.join()}
                    className="flex items-center justify-between gap-4"
                  >
                    <span className="text-sm text-foreground/90">{shortcut.label}</span>
                    <div className="flex items-center gap-1">
                      {shortcut.keys.map((key, i) => (
                        <span key={key} className="flex items-center gap-1">
                          {i > 0 && <span className="text-xs text-muted-foreground">depois</span>}
                          <KeyCap>{key}</KeyCap>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-border px-5 py-3">
          <p className="text-xs text-muted-foreground">
            Pressione <KeyCap>Esc</KeyCap> para fechar &middot; Atalhos ficam desabilitados em campos de texto
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
