import { PrioriteRappel } from "./reminder";

export type StatutTache = "INBOX" | "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "POSTPONED";

export interface Tache {
    id: string;
    title: string;
    description?: string;
    status: StatutTache;
    scheduledDate?: Date;
    estimatedDuration?: number;
    priority: PrioriteRappel;
    personId?: string;
    createdAt: Date;
    updatedAt: Date;
    completedAt?: Date;
}