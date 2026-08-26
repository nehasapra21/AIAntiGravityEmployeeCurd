export interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  salary: number;
  photoUrl?: string | null;
  createdAt: string;
  updatedAt?: string | null;
}

export interface EmployeeCreateDto {
  name: string;
  email: string;
  department: string;
  salary: number;
  photoUrl?: string | null;
}

export interface EmployeeUpdateDto {
  name: string;
  email: string;
  department: string;
  salary: number;
  photoUrl?: string | null;
}
