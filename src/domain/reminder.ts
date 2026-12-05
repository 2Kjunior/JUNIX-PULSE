export type PrioriteRappel = "LOW" | "NORMAL" | "HIGH" | "URGENT";

export type StatutRappel =
    | "PENDING"
    | "SNOOZED"
    | "MISSED"
    | "COMPLETED"
    | "DELETED";

export type SorteAction = "NONE" | "CALL" | "SMS" | "WHATSAPP" | "EMAIL";

export interface Rappel {
    id: string;
    title: string;
    notes?: string;
    scheduledAt: Date;
    priority: PrioriteRappel;
    status: StatutRappel;
    actionType: SorteAction;
    personId?: string;
    recurrenceRuleId?: string;
    createdAt: Date;
    updatedAt: Date;
    completedAt?: Date;
    deletedAt?: Date;
}