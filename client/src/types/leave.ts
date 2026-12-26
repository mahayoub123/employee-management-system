export type LeaveType = "annual" | "sick" | "unpaid" | "personal";

export type LeaveStatus = "pending" | "approved" | "rejected";

export interface LeaveEmployee {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  position?: string;
}

export interface LeaveReviewer {
  _id: string;
  name: string;
  email: string;
}

export interface LeaveRequest {
  _id: string;
  employee: LeaveEmployee | string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  reviewedBy?: LeaveReviewer | string | null;
  reviewedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type LeaveStatusFilter = "all" | LeaveStatus;
