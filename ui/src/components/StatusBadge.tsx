import { cn } from "../lib/utils";
import { statusBadge, statusBadgeDefault } from "../lib/status-colors";
import { t } from "@/lib/i18n";

const statusLabels: Record<string, string> = {
  running: "executando",
  paused: "pausado",
  error: "erro",
  active: "ativo",
  idle: "ocioso",
  terminated: "encerrado",
  queued: "em fila",
  succeeded: "sucesso",
  failed: "falhou",
  timed_out: "expirado",
  todo: "a fazer",
  in_progress: "em progresso",
  in_review: "em revisão",
  done: "concluído",
  blocked: "bloqueado",
  cancelled: "cancelado",
  backlog: "backlog",
  planned: "planejado",
  completed: "concluído",
  not_started: "não iniciado",
  on_track: "no prazo",
  at_risk: "em risco",
  behind: "atrasado",
  archived: "arquivado",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap shrink-0",
        statusBadge[status] ?? statusBadgeDefault
      )}
    >
      {statusLabels[status] ?? status.replace("_", " ")}
    </span>
  );
}
