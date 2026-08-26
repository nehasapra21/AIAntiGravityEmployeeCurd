import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';
import { AuthService } from '../../services/auth.service';
import { Employee } from '../../models/employee.model';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.css']
})
export class EmployeeListComponent implements OnInit {
  public employeeService = inject(EmployeeService);
  public authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  searchTerm = '';
  selectedDepartment = '';
  departments: string[] = [];

  isLoading = true;
  errorMessage = '';
  successMessage = '';

  // Delete modal state
  showDeleteModal = false;
  employeeToDelete: Employee | null = null;
  isDeleting = false;

  // Detail modal state
  showDetailModal = false;
  selectedEmployee: Employee | null = null;

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.employeeService.getEmployees().subscribe({
      next: (data) => {
        this.employees = data;
        this.extractDepartments();
        this.applyFilter();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 401) {
          this.errorMessage = 'Your session has expired. Please login again.';
        } else if (err.status === 403) {
          this.errorMessage = 'You do not have permission to perform this action.';
        } else {
          this.errorMessage = 'Failed to load employees from the database. Please try again.';
        }
        this.cdr.detectChanges();
      }
    });
  }

  extractDepartments(): void {
    const deptSet = new Set<string>();
    this.employees.forEach(e => {
      if (e.department) deptSet.add(e.department);
    });
    this.departments = Array.from(deptSet).sort();
  }

  applyFilter(): void {
    let result = this.employees;

    if (this.selectedDepartment) {
      result = result.filter(e => e.department === this.selectedDepartment);
    }

    if (this.searchTerm && this.searchTerm.trim()) {
      const term = this.searchTerm.trim().toLowerCase();
      result = result.filter(e =>
        e.name.toLowerCase().includes(term) ||
        e.email.toLowerCase().includes(term) ||
        e.department.toLowerCase().includes(term)
      );
    }

    this.filteredEmployees = result;
    this.cdr.detectChanges();
  }

  onSearchChange(): void {
    this.applyFilter();
  }

  onDepartmentChange(): void {
    this.applyFilter();
  }

  // View Details Modal
  viewDetails(employee: Employee): void {
    this.selectedEmployee = employee;
    this.showDetailModal = true;
    this.cdr.detectChanges();
  }

  closeDetails(): void {
    this.showDetailModal = false;
    this.selectedEmployee = null;
    this.cdr.detectChanges();
  }

  // Delete Modal
  confirmDelete(employee: Employee, event?: MouseEvent): void {
    if (event) {
      event.stopPropagation();
    }
    this.employeeToDelete = employee;
    this.showDeleteModal = true;
    this.cdr.detectChanges();
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.employeeToDelete = null;
    this.isDeleting = false;
    this.cdr.detectChanges();
  }

  executeDelete(): void {
    if (!this.employeeToDelete) return;

    this.isDeleting = true;
    this.cdr.detectChanges();

    const empId = this.employeeToDelete.id;
    const empName = this.employeeToDelete.name;

    this.employeeService.deleteEmployee(empId).subscribe({
      next: () => {
        this.isDeleting = false;
        this.showDeleteModal = false;
        if (this.selectedEmployee?.id === empId) {
          this.showDetailModal = false;
          this.selectedEmployee = null;
        }
        this.employeeToDelete = null;
        this.successMessage = `Employee "${empName}" was deleted successfully.`;
        this.loadEmployees();
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 4000);
      },
      error: (err) => {
        this.isDeleting = false;
        this.showDeleteModal = false;
        this.employeeToDelete = null;
        if (err.status === 403) {
          this.errorMessage = 'You do not have permission to delete employees (Admin only).';
        } else if (err.status === 404) {
          this.errorMessage = 'Employee not found in the database.';
        } else {
          this.errorMessage = 'Failed to delete employee. Please try again.';
        }
        this.cdr.detectChanges();
      }
    });
  }
}
