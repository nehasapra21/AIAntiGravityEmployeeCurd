import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Employee, EmployeeCreateDto, EmployeeUpdateDto } from '../models/employee.model';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/employees`;

  /**
   * Get all employees (accessible to authenticated Admin & User)
   */
  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.baseUrl, {
      withCredentials: true
    });
  }

  /**
   * Get employee by ID (accessible to authenticated Admin & User)
   */
  getEmployee(id: number): Observable<Employee> {
    return this.http.get<Employee>(`${this.baseUrl}/${id}`, {
      withCredentials: true
    });
  }

  /**
   * Upload employee photo (Admin only)
   */
  uploadPhoto(file: File): Observable<{ photoUrl: string }> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<{ photoUrl: string }>(`${this.baseUrl}/upload-photo`, formData, {
      withCredentials: true
    });
  }

  /**
   * Create employee (Admin only)
   */
  createEmployee(dto: EmployeeCreateDto): Observable<Employee> {
    return this.http.post<Employee>(this.baseUrl, dto, {
      withCredentials: true
    });
  }

  /**
   * Update employee (Admin only)
   */
  updateEmployee(id: number, dto: EmployeeUpdateDto): Observable<Employee> {
    return this.http.put<Employee>(`${this.baseUrl}/${id}`, dto, {
      withCredentials: true
    });
  }

  /**
   * Delete employee (Admin only)
   */
  deleteEmployee(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, {
      withCredentials: true
    });
  }

  /**
   * Convert relative photo URL to absolute backend URL
   */
  getFullPhotoUrl(relativeUrl?: string | null): string | null {
    if (!relativeUrl) return null;
    if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
      return relativeUrl;
    }
    return `${environment.apiUrl}${relativeUrl}`;
  }
}
