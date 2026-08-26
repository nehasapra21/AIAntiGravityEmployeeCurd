import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  loginForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  returnUrl = '/employees';

  ngOnInit(): void {
    if (this.authService.currentUserValue) {
      this.router.navigate(['/employees']);
      return;
    }

    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/employees';

    this.loginForm = this.fb.group({
      usernameOrEmail: ['', [Validators.required]],
      password: ['', [Validators.required]]
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  fillAdminCredentials(): void {
    this.loginForm.patchValue({
      usernameOrEmail: 'admin',
      password: 'Admin@123'
    });
    this.cdr.detectChanges();
  }

  onSubmit(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.cdr.detectChanges();
      return;
    }

    this.isLoading = true;
    this.cdr.detectChanges();

    const { usernameOrEmail, password } = this.loginForm.value;

    this.authService.login({ usernameOrEmail, password }).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 401) {
          this.errorMessage = 'Invalid username/email or password.';
        } else if (err.status === 0) {
          this.errorMessage = `Unable to connect to the backend server (${environment.apiUrl}). Please ensure the API is running or wait a moment for the server to wake up.`;
        } else if (err.error?.message) {
          this.errorMessage = err.error.message;
        } else {
          this.errorMessage = 'Something went wrong during login. Please try again.';
        }
        this.cdr.detectChanges();
      }
    });
  }
}
