export interface DashboardEmployees {
  total: number;
  active: number;
  inactive: number;
}

export interface DashboardDepartments {
  total: number;
}

export interface DashboardLeaves {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface DashboardPayroll {
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  totalRecords: number;
  paidRecords: number;
  pendingRecords: number;
}

export interface RecentEmployee {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  position: string;
  status: "active" | "inactive";
  hireDate: string;
  department?: {
    name: string;
  } | null;
}

export interface RecentLeave {
  _id: string;
  employee?: {
    firstName: string;
    lastName: string;
    email: string;
  } | null;
  leaveType: "annual" | "sick" | "unpaid" | "personal";
  startDate: string;
  endDate: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface DashboardOverview {
  employees: DashboardEmployees;
  departments: DashboardDepartments;
  leaves: DashboardLeaves;
  payroll: DashboardPayroll;
  recentEmployees: RecentEmployee[];
  recentLeaves: RecentLeave[];
}

export interface DepartmentAnalytics {
  id: string;
  name: string;
  description?: string;
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
}

export interface MonthlySalaryAnalytics {
  month: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  records: number;
}
