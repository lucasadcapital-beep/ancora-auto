import type { Agent } from "@paperclipai/shared";

type ActivityDetails = Record<string, unknown> | null | undefined;

type ActivityParticipant = {
  type: "agent" | "user";
  agentId?: string | null;
  userId?: string | null;
};

type ActivityIssueReference = {
  id?: string | null;
  identifier?: string | null;
  title?: string | null;
};

interface ActivityFormatOptions {
  agentMap?: Map<string, Agent>;
  currentUserId?: string | null;
}

const ACTIVITY_ROW_VERBS: Record<string, string> = {
  "issue.created": "criou",
  "issue.updated": "atualizou",
  "issue.checked_out": "retirou para edição",
  "issue.released": "liberou",
  "issue.comment_added": "comentou em",
  "issue.attachment_added": "anexou arquivo em",
  "issue.attachment_removed": "removeu anexo de",
  "issue.document_created": "criou documento em",
  "issue.document_updated": "atualizou o documento em",
  "issue.document_deleted": "excluiu documento de",
  "issue.commented": "comentou em",
  "issue.deleted": "excluiu",
  "agent.created": "criou",
  "agent.updated": "atualizou",
  "agent.paused": "pausou",
  "agent.resumed": "retomou",
  "agent.terminated": "encerrou",
  "agent.key_created": "criou chave de API para",
  "agent.budget_updated": "atualizou o orçamento de",
  "agent.runtime_session_reset": "reiniciou a sessão de",
  "heartbeat.invoked": "acionou heartbeat em",
  "heartbeat.cancelled": "cancelou heartbeat em",
  "approval.created": "solicitou aprovação",
  "approval.approved": "aprovou",
  "approval.rejected": "rejeitou",
  "project.created": "criou",
  "project.updated": "atualizou",
  "project.deleted": "excluiu",
  "goal.created": "criou",
  "goal.updated": "atualizou",
  "goal.deleted": "excluiu",
  "cost.reported": "registrou custo de",
  "cost.recorded": "registrou custo de",
  "company.created": "criou a empresa",
  "company.updated": "atualizou a empresa",
  "company.archived": "arquivou",
  "company.budget_updated": "atualizou o orçamento de",
};

const ISSUE_ACTIVITY_LABELS: Record<string, string> = {
  "issue.created": "criou a tarefa",
  "issue.updated": "atualizou a tarefa",
  "issue.checked_out": "retirou a tarefa para edição",
  "issue.released": "liberou a tarefa",
  "issue.comment_added": "adicionou um comentário",
  "issue.feedback_vote_saved": "salvou feedback em uma saída de IA",
  "issue.attachment_added": "adicionou um anexo",
  "issue.attachment_removed": "removeu um anexo",
  "issue.document_created": "criou um documento",
  "issue.document_updated": "atualizou um documento",
  "issue.document_deleted": "excluiu um documento",
  "issue.deleted": "excluiu a tarefa",
  "agent.created": "criou um agente",
  "agent.updated": "atualizou o agente",
  "agent.paused": "pausou o agente",
  "agent.resumed": "retomou o agente",
  "agent.terminated": "encerrou o agente",
  "heartbeat.invoked": "acionou um heartbeat",
  "heartbeat.cancelled": "cancelou um heartbeat",
  "approval.created": "solicitou aprovação",
  "approval.approved": "aprovou",
  "approval.rejected": "rejeitou",
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function humanizeValue(value: unknown): string {
  if (typeof value !== "string") return String(value ?? "nenhum");
  return value.replace(/_/g, " ");
}

function humanizeIssueStatus(value: unknown): string {
  if (typeof value !== "string") return String(value ?? "nenhum");
  const map: Record<string, string> = {
    backlog: "backlog",
    todo: "a fazer",
    in_progress: "em andamento",
    in_review: "em revisão",
    blocked: "bloqueado",
    done: "concluído",
    cancelled: "cancelado",
  };
  return map[value] ?? humanizeValue(value);
}

function humanizePriority(value: unknown): string {
  if (typeof value !== "string") return String(value ?? "nenhum");
  const map: Record<string, string> = {
    urgent: "urgente",
    high: "alta",
    medium: "média",
    low: "baixa",
  };
  return map[value] ?? humanizeValue(value);
}

function isActivityParticipant(value: unknown): value is ActivityParticipant {
  const record = asRecord(value);
  if (!record) return false;
  return record.type === "agent" || record.type === "user";
}

function isActivityIssueReference(value: unknown): value is ActivityIssueReference {
  return asRecord(value) !== null;
}

function readParticipants(details: ActivityDetails, key: string): ActivityParticipant[] {
  const value = details?.[key];
  if (!Array.isArray(value)) return [];
  return value.filter(isActivityParticipant);
}

function readIssueReferences(details: ActivityDetails, key: string): ActivityIssueReference[] {
  const value = details?.[key];
  if (!Array.isArray(value)) return [];
  return value.filter(isActivityIssueReference);
}

function formatUserLabel(userId: string | null | undefined, currentUserId?: string | null): string {
  if (!userId || userId === "local-board") return "Quadro";
  if (currentUserId && userId === currentUserId) return "Você";
  return `usuário ${userId.slice(0, 5)}`;
}

function formatParticipantLabel(participant: ActivityParticipant, options: ActivityFormatOptions): string {
  if (participant.type === "agent") {
    const agentId = participant.agentId ?? "";
    return options.agentMap?.get(agentId)?.name ?? "agente";
  }
  return formatUserLabel(participant.userId, options.currentUserId);
}

function formatIssueReferenceLabel(reference: ActivityIssueReference): string {
  if (reference.identifier) return reference.identifier;
  if (reference.title) return reference.title;
  if (reference.id) return reference.id.slice(0, 8);
  return "tarefa";
}

function formatChangedEntityLabel(
  singular: string,
  plural: string,
  labels: string[],
): string {
  if (labels.length <= 0) return plural;
  if (labels.length === 1) return `${singular} ${labels[0]}`;
  return `${labels.length} ${plural}`;
}

function formatIssueUpdatedVerb(details: ActivityDetails): string | null {
  if (!details) return null;
  const previous = asRecord(details._previous) ?? {};
  if (details.status !== undefined) {
    const from = previous.status;
    return from
      ? `alterou o status de ${humanizeIssueStatus(from)} para ${humanizeIssueStatus(details.status)} em`
      : `alterou o status para ${humanizeIssueStatus(details.status)} em`;
  }
  if (details.priority !== undefined) {
    const from = previous.priority;
    return from
      ? `alterou a prioridade de ${humanizePriority(from)} para ${humanizePriority(details.priority)} em`
      : `alterou a prioridade para ${humanizePriority(details.priority)} em`;
  }
  return null;
}

function formatIssueUpdatedAction(details: ActivityDetails): string | null {
  if (!details) return null;
  const previous = asRecord(details._previous) ?? {};
  const parts: string[] = [];

  if (details.status !== undefined) {
    const from = previous.status;
    parts.push(
      from
        ? `alterou o status de ${humanizeIssueStatus(from)} para ${humanizeIssueStatus(details.status)}`
        : `alterou o status para ${humanizeIssueStatus(details.status)}`,
    );
  }
  if (details.priority !== undefined) {
    const from = previous.priority;
    parts.push(
      from
        ? `alterou a prioridade de ${humanizePriority(from)} para ${humanizePriority(details.priority)}`
        : `alterou a prioridade para ${humanizePriority(details.priority)}`,
    );
  }
  if (details.assigneeAgentId !== undefined || details.assigneeUserId !== undefined) {
    parts.push(details.assigneeAgentId || details.assigneeUserId ? "atribuiu a tarefa" : "removeu a atribuição da tarefa");
  }
  if (details.title !== undefined) parts.push("atualizou o título");
  if (details.description !== undefined) parts.push("atualizou a descrição");

  return parts.length > 0 ? parts.join(", ") : null;
}

function formatStructuredIssueChange(input: {
  action: string;
  details: ActivityDetails;
  options: ActivityFormatOptions;
  forIssueDetail: boolean;
}): string | null {
  const details = input.details;
  if (!details) return null;

  if (input.action === "issue.blockers_updated") {
    const added = readIssueReferences(details, "addedBlockedByIssues").map(formatIssueReferenceLabel);
    const removed = readIssueReferences(details, "removedBlockedByIssues").map(formatIssueReferenceLabel);
    if (added.length > 0 && removed.length === 0) {
      const changed = formatChangedEntityLabel("bloqueio", "bloqueios", added);
      return input.forIssueDetail ? `adicionou ${changed}` : `adicionou ${changed} em`;
    }
    if (removed.length > 0 && added.length === 0) {
      const changed = formatChangedEntityLabel("bloqueio", "bloqueios", removed);
      return input.forIssueDetail ? `removeu ${changed}` : `removeu ${changed} de`;
    }
    return input.forIssueDetail ? "atualizou bloqueios" : "atualizou bloqueios em";
  }

  if (input.action === "issue.reviewers_updated" || input.action === "issue.approvers_updated") {
    const added = readParticipants(details, "addedParticipants").map((participant) => formatParticipantLabel(participant, input.options));
    const removed = readParticipants(details, "removedParticipants").map((participant) => formatParticipantLabel(participant, input.options));
    const singular = input.action === "issue.reviewers_updated" ? "revisor" : "aprovador";
    const plural = input.action === "issue.reviewers_updated" ? "revisores" : "aprovadores";
    if (added.length > 0 && removed.length === 0) {
      const changed = formatChangedEntityLabel(singular, plural, added);
      return input.forIssueDetail ? `adicionou ${changed}` : `adicionou ${changed} em`;
    }
    if (removed.length > 0 && added.length === 0) {
      const changed = formatChangedEntityLabel(singular, plural, removed);
      return input.forIssueDetail ? `removeu ${changed}` : `removeu ${changed} de`;
    }
    return input.forIssueDetail ? `atualizou ${plural}` : `atualizou ${plural} em`;
  }

  return null;
}

export function formatActivityVerb(
  action: string,
  details?: Record<string, unknown> | null,
  options: ActivityFormatOptions = {},
): string {
  if (action === "issue.updated") {
    const issueUpdatedVerb = formatIssueUpdatedVerb(details);
    if (issueUpdatedVerb) return issueUpdatedVerb;
  }

  const structuredChange = formatStructuredIssueChange({
    action,
    details,
    options,
    forIssueDetail: false,
  });
  if (structuredChange) return structuredChange;

  return ACTIVITY_ROW_VERBS[action] ?? action.replace(/[._]/g, " ");
}

export function formatIssueActivityAction(
  action: string,
  details?: Record<string, unknown> | null,
  options: ActivityFormatOptions = {},
): string {
  if (action === "issue.updated") {
    const issueUpdatedAction = formatIssueUpdatedAction(details);
    if (issueUpdatedAction) return issueUpdatedAction;
  }

  const structuredChange = formatStructuredIssueChange({
    action,
    details,
    options,
    forIssueDetail: true,
  });
  if (structuredChange) return structuredChange;

  if (
    (action === "issue.document_created" || action === "issue.document_updated" || action === "issue.document_deleted") &&
    details
  ) {
    const key = typeof details.key === "string" ? details.key : "documento";
    const title = typeof details.title === "string" && details.title ? ` (${details.title})` : "";
    return `${ISSUE_ACTIVITY_LABELS[action] ?? action} ${key}${title}`;
  }

  return ISSUE_ACTIVITY_LABELS[action] ?? action.replace(/[._]/g, " ");
}
