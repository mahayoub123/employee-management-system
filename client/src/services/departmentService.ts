import api from "./api";
import type { Department, DepartmentFormData } from "../types/department";

interface DepartmentListResponse {
  success: boolean;
  count: number;
  data: Department[];
}

interface DepartmentResponse {
  success: boolean;
  message?: string;
  data: Department;
}

interface DeleteDepartmentResponse {
  success: boolean;
  message: string;
}

export const getDepartments = async (): Promise<Department[]> => {
  const response = await api.get<DepartmentListResponse>("/departments");

  return response.data.data;
};

export const createDepartment = async (
  data: DepartmentFormData,
): Promise<Department> => {
  const response = await api.post<DepartmentResponse>("/departments", data);

  return response.data.data;
};

export const updateDepartment = async (
  id: string,
  data: DepartmentFormData,
): Promise<Department> => {
  const response = await api.put<DepartmentResponse>(
    `/departments/${id}`,
    data,
  );

  return response.data.data;
};

export const deleteDepartment = async (id: string): Promise<string> => {
  const response = await api.delete<DeleteDepartmentResponse>(
    `/departments/${id}`,
  );

  return response.data.message;
};
