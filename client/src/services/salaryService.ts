import api from "./api";
import type { Salary, SalaryFormData, SalaryStatus } from "../types/salary";

export const getSalaries = async (): Promise<Salary[]> => {
  const response = await api.get("/salaries");
  return response.data.data;
};

export const createSalary = async (
  salaryData: SalaryFormData,
): Promise<Salary> => {
  const response = await api.post("/salaries", salaryData);
  return response.data.data;
};

export const updateSalaryStatus = async (
  id: string,
  status: SalaryStatus,
): Promise<Salary> => {
  const response = await api.patch(`/salaries/${id}/status`, {
    status,
  });

  return response.data.data;
};
