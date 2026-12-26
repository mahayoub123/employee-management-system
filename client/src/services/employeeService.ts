import api from "./api";
import type { Employee, EmployeeFormData } from "../types/employee";

interface EmployeeResponse {
  success: boolean;
  count?: number;
  data: Employee[] | Employee;
}

export const getEmployees = async (): Promise<Employee[]> => {
  const response = await api.get<EmployeeResponse>("/employees");

  if (!Array.isArray(response.data.data)) {
    throw new Error("Invalid employees response");
  }

  return response.data.data;
};

export const createEmployee = async (
  employee: EmployeeFormData,
): Promise<Employee> => {
  const response = await api.post<EmployeeResponse>("/employees", employee);

  if (Array.isArray(response.data.data)) {
    throw new Error("Invalid employee response");
  }

  return response.data.data;
};

export const updateEmployee = async (
  id: string,
  employee: Partial<EmployeeFormData>,
): Promise<Employee> => {
  const response = await api.put<EmployeeResponse>(
    `/employees/${id}`,
    employee,
  );

  if (Array.isArray(response.data.data)) {
    throw new Error("Invalid employee response");
  }

  return response.data.data;
};

export const deleteEmployee = async (id: string): Promise<void> => {
  await api.delete(`/employees/${id}`);
};
