export interface Department {
  _id: string;
  name: string;
}

export interface Employee {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  position: string;
  department: Department;
  hireDate: string;
  status: "active" | "inactive";
}

export interface EmployeeFormData {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  phone: string;
  position: string;
  department: string;
  hireDate: string;
}
