export type SalaryStatus = "pending" | "paid";

export interface SalaryEmployee {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  position?: string;
}

export interface Salary {
  _id: string;
  employee: SalaryEmployee | string;
  amount: number;
  currency: string;
  month: number;
  year: number;
  paymentDate?: string | null;
  status: SalaryStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface SalaryFormData {
  employee: string;
  amount: number;
  currency: string;
  month: number;
  year: number;
}

export interface SalaryEmployeeOption {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: "active" | "inactive";
}
