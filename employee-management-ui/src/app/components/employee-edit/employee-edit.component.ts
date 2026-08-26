import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/employee.model';

@Component({
  selector: 'app-employee-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './employee-edit.component.html',
  styleUrls: ['./employee-edit.component.css']
})
export class EmployeeEditComponent implements OnInit {
  private fb = inject(FormBuilder);
  public employeeService = inject(EmployeeService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  employeeId!: number;
  employeeForm!: FormGroup;
  isLoading = true;
  isSubmitting = false;
  isUploadingPhoto = false;
  errorMessage = '';

  photoPreviewUrl: string | null = null;
  uploadedPhotoUrl: string | null = null;

  departments = [
    'Engineering',
    'Human Resources',
    'Finance & Accounting',
    'Marketing & Sales',
    'Operations',
    'Product Management',
    'Customer Support',
    'Legal & Compliance'
  ];

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam || isNaN(Number(idParam))) {
      this.router.navigate(['/employees']);
      return;
    }

    this.employeeId = Number(idParam);

    this.employeeForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      department: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      salary: ['', [Validators.required, Validators.min(0.01), Validators.max(10000000)]]
    });

    this.loadEmployeeData();
  }

  get f() {
    return this.employeeForm.controls;
  }

  loadEmployeeData(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.employeeService.getEmployee(this.employeeId).subscribe({
      next: (emp: Employee) => {
        this.employeeForm.patchValue({
          name: emp.name,
          email: emp.email,
          department: emp.department,
          salary: emp.salary
        });
        if (emp.photoUrl) {
          this.uploadedPhotoUrl = emp.photoUrl;
          this.photoPreviewUrl = this.employeeService.getFullPhotoUrl(emp.photoUrl);
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 404) {
          this.errorMessage = 'Employee not found in the database.';
        } else if (err.status === 403) {
          this.errorMessage = 'You do not have permission to edit employees (Admin only).';
        } else {
          this.errorMessage = 'Failed to load employee details.';
        }
        this.cdr.detectChanges();
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];

    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage = 'Image size must be less than 5MB.';
      this.cdr.detectChanges();
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      this.photoPreviewUrl = reader.result as string;
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);

    this.isUploadingPhoto = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.employeeService.uploadPhoto(file).subscribe({
      next: (res) => {
        this.uploadedPhotoUrl = res.photoUrl;
        this.isUploadingPhoto = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isUploadingPhoto = false;
        this.errorMessage = err.error?.message || 'Failed to upload photo. Please try another image.';
        this.cdr.detectChanges();
      }
    });
  }

  removePhoto(): void {
    this.photoPreviewUrl = null;
    this.uploadedPhotoUrl = null;
    this.cdr.detectChanges();
  }

  onSubmit(): void {
    this.errorMessage = '';

    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      this.cdr.detectChanges();
      return;
    }

    if (this.isUploadingPhoto) {
      this.errorMessage = 'Please wait for the photo upload to complete.';
      this.cdr.detectChanges();
      return;
    }

    this.isSubmitting = true;
    this.cdr.detectChanges();

    const formValue = this.employeeForm.value;
    const dto = {
      name: formValue.name.trim(),
      email: formValue.email.trim(),
      department: formValue.department.trim(),
      salary: Number(formValue.salary),
      photoUrl: this.uploadedPhotoUrl
    };

    this.employeeService.updateEmployee(this.employeeId, dto).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.cdr.detectChanges();
        this.router.navigate(['/employees']);
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err.status === 409) {
          this.errorMessage = err.error?.message || 'Another employee with this email already exists.';
        } else if (err.status === 404) {
          this.errorMessage = 'Employee not found in the database.';
        } else if (err.status === 403) {
          this.errorMessage = 'You do not have permission to update employees (Admin only).';
        } else if (err.error?.message) {
          this.errorMessage = err.error.message;
        } else {
          this.errorMessage = 'Failed to update employee. Please try again.';
        }
        this.cdr.detectChanges();
      }
    });
  }
}
