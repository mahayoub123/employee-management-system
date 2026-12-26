export interface DepartmentManager {
  _id: string;
  firstName: string;
  lastName: string;
}

export interface Department {
  _id: string;
  name: string;
  description: string;
  manager: DepartmentManager | null;
  createdAt?: string;
}

export interface DepartmentFormData {
  name: string;
  description: string;
}
