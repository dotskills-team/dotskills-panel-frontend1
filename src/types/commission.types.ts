import type { ICommissionFigures, ProjectStatus } from "./project.types";

export interface ICommissionPerson {
  _id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface ICommissionPayment {
  _id: string;
  user: ICommissionPerson | null;
  amount: number;
  financialAccountId: { _id: string; accountName: string } | null;
  paymentDate: string;
  note?: string;
  recordedBy: ICommissionPerson | null;
  isReversed: boolean;
  reversedAt?: string | null;
  reversedBy?: ICommissionPerson | null;
}

export interface ICommissionRow extends ICommissionFigures {
  projectId: string;
  projectName: string;
  status: ProjectStatus;
  startDate: string;
  isDeleted: boolean;
  clientName: string;
  staff: ICommissionPerson | null;
  projectValue: number;
  commissionPercentage: number;
  history: ICommissionPayment[];
}

export interface ICommissionStats {
  totalCommission: number;
  totalEarned: number;
  totalPaid: number;
  totalDue: number;
  totalRemaining: number;
}

export interface PayCommissionPayload {
  amount: number;
  financialAccountId: string;
  paymentDate: string;
  note?: string;
}
