import { Injectable, inject, signal, computed, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

interface User {
  id: number;
  email: string;
  name: string | null;
}

interface AuthResponse {
  user: User;
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  private currentUser = signal<User | null>(null);
  private tokenSignal = signal<string | null>(this.getStoredToken());

  user = this.currentUser.asReadonly();
  isAuthenticated = computed(() => !!this.tokenSignal());
  token = this.tokenSignal.asReadonly();

  constructor() {
    if (this.tokenSignal()) {
      this.loadUser();
    }
  }

  register(email: string, password: string, name?: string) {
    return this.http.post<AuthResponse>('/api/auth/register', { email, password, name }).pipe(
      tap((res) => this.handleAuth(res)),
    );
  }

  login(email: string, password: string) {
    return this.http.post<AuthResponse>('/api/auth/login', { email, password }).pipe(
      tap((res) => this.handleAuth(res)),
    );
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
    }
    this.currentUser.set(null);
    this.tokenSignal.set(null);
    this.router.navigate(['/login']);
  }

  refreshUser() {
    this.loadUser();
  }

  private loadUser() {
    this.http.get<User>('/api/auth/me').subscribe({
      next: (user) => this.currentUser.set(user),
      error: (err) => {
        if (err.status === 401) {
          this.logout();
        }
      },
    });
  }

  private handleAuth(res: AuthResponse) {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('token', res.token);
    }
    this.tokenSignal.set(res.token);
    this.currentUser.set(res.user);
  }

  private getStoredToken(): string | null {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return null;
    return localStorage.getItem('token');
  }
}
