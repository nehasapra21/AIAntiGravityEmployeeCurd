import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';

@Component({
  selector: 'app-employee-add',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './employee-add.component.html',
  styleUrls: ['./employee-add.component.css']
})
export class EmployeeAddComponent implements OnInit {
  private fb = inject(FormBuilder);
  public employeeService = inject(EmployeeService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  employeeForm!: FormGroup;
  isLoading = false;
  isUploadingPhoto = false;
  errorMessage = '';

  selectedPhotoFile: File | null = null;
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
    this.employeeForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      department: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      salary: ['', [Validators.required, Validators.min(0.01), Validators.max(10000000)]]
    });
  }

  get f() {
    return this.employeeForm.controls;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];

    // Validate size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage = 'Image size must be less than 5MB.';
      this.cdr.detectChanges();
      return;
    }

    this.selectedPhotoFile = file;

    // Create client-side preview
    const reader = new FileReader();
    reader.onload = () => {
      this.photoPreviewUrl = reader.result as string;
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);

    // Auto upload photo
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
    this.selectedPhotoFile = null;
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

    this.isLoading = true;
    this.cdr.detectChanges();

    const formValue = this.employeeForm.value;
    const dto = {
      name: formValue.name.trim(),
      email: formValue.email.trim(),
      department: formValue.department.trim(),
      salary: Number(formValue.salary),
      photoUrl: this.uploadedPhotoUrl
    };

    this.employeeService.createEmployee(dto).subscribe({
      next: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.router.navigate(['/employees']);
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 409) {
          this.errorMessage = err.error?.message || 'An employee with this email already exists.';
        } else if (err.status === 403) {
          this.errorMessage = 'You do not have permission to add employees (Admin only).';
        } else if (err.error?.message) {
          this.errorMessage = err.error.message;
        } else {
          this.errorMessage = 'Failed to create employee. Please verify details and try again.';
        }
        this.cdr.detectChanges();
      }
    });
  }
}
