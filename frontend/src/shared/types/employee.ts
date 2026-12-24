//frontend/src/shared/types/employee.ts
export type EmployeeAccountStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string | null;
  role: "EMPLOYEE";
  accountStatus: EmployeeAccountStatus;
  isPermanentAdmin: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeListResponse {
  status: string;
  data: Employee[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface EmployeeResponse {
  status: string;
  message?: string;
  data: Employee;
}

export interface EmployeeListParams {
  search?: string;
  accountStatus?: EmployeeAccountStatus;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface UpdateEmployeeData {
  name: string;
  email: string;
  phone: string;
  department?: string;
}

export interface CreateEmployeeData {
  name: string;
  email: string;
  phone: string;
  department: string;
  password: string;
}