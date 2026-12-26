import api from "./api";

import type {
  DashboardOverview,
  DepartmentAnalytics,
  MonthlySalaryAnalytics,
} from "../types/dashboard";

export const getDashboardOverview = async (): Promise<DashboardOverview> => {
  const response = await api.get("/dashboard/overview");
  return response.data.data;
};

export const getDepartmentAnalytics = async (): Promise<
  DepartmentAnalytics[]
> => {
  const response = await api.get("/dashboard/departments");
  return response.data.data;
};

export const getMonthlySalaryAnalytics = async (
  year?: number,
): Promise<MonthlySalaryAnalytics[]> => {
  const response = await api.get("/dashboard/monthly-salaries", {
    params: year ? { year } : {},
  });

  return response.data.data;
};
