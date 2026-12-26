import api from "./api";

import type { LeaveRequest, LeaveStatus } from "../types/leave";

interface LeavesResponse {
  success: boolean;
  count: number;
  data: LeaveRequest[];
}

interface LeaveResponse {
  success: boolean;
  message: string;
  data: LeaveRequest;
}

export const getLeaves = async (
  status?: LeaveStatus,
): Promise<LeaveRequest[]> => {
  const response = await api.get<LeavesResponse>("/leaves", {
    params: status ? { status } : {},
  });

  return response.data.data;
};

export const reviewLeave = async (
  id: string,
  status: "approved" | "rejected",
): Promise<LeaveRequest> => {
  const response = await api.patch<LeaveResponse>(`/leaves/${id}/review`, {
    status,
  });

  return response.data.data;
};
