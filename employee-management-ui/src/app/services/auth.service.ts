import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, catchError, map, of, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginRequest, LoginResponse, RegisterRequest, User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly baseUrl = `${environment.apiUrl}/api/auth`;

  // In-memory state only (NO JWT stored here or in localStorage/sessionStorage)
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private isCheckingAuthSubject = new BehaviorSubject<boolean>(true);
  public isCheckingAuth$ = this.isCheckingAuthSubject.asObservable();

  public isAuthenticated$: Observable<boolean> = this.currentUser$.pipe(
    map(user => !!user)
  );

  public isAdmin$: Observable<boolean> = this.currentUser$.pipe(
    map(user => user?.role?.toLowerCase() === 'admin')
  );

  get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  get isAdmin(): boolean {
    return this.currentUserSubject.value?.role?.toLowerCase() === 'admin';
  }

  get isAuthenticated(): boolean {
    return !!this.currentUserSubject.value;
  }

  /**
   * Check authentication status with backend /api/auth/me using HttpOnly cookie
   */
  checkAuthentication(): Observable<User | null> {
    this.isCheckingAuthSubject.next(true);
    return this.http.get<User>(`${this.baseUrl}/me`, { withCredentials: true }).pipe(
      tap(user => {
        this.currentUserSubject.next(user);
        this.isCheckingAuthSubject.next(false);
      }),
      catchError(() => {
        this.currentUserSubject.next(null);
        this.isCheckingAuthSubject.next(false);
        return of(null);
      })
    );
  }

  /**
   * Register a new user
   */
  register(request: RegisterRequest): Observable<User> {
    return this.http.post<User>(`${this.baseUrl}/register`, request, {
      withCredentials: true
    });
  }

  /**
   * Login user: Server sets the HttpOnly access_token cookie automatically.
   * Angular only receives non-sensitive user info (Id, Username, Email, Role).
   */
  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, request, {
      withCredentials: true
    }).pipe(
      tap(response => {
        if (response && response.user) {
          this.currentUserSubject.next(response.user);
        }
      })
    );
  }

  /**
   * Logout user: Backend clears the HttpOnly cookie.
   * Angular clears local state and navigates to login.
   */
  logout(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/logout`, {}, {
      withCredentials: true
    }).pipe(
      tap(() => {
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
      }),
      catchError(() => {
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
        return of({ message: 'Logged out' });
      })
    );
  }
}
