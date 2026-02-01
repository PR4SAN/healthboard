import { Injectable, inject, signal, computed } from '@angular/core';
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
    localStorage.removeItem('token');
    this.currentUser.set(null);
    this.tokenSignal.set(null);
    this.router.navigate(['/login']);
  }

  private loadUser() {
    this.http.get<User>('/api/auth/me').subscribe({
      next: (user) => this.currentUser.set(user),
      error: () => this.logout(),
    });
  }

  private handleAuth(res: AuthResponse) {
    localStorage.setItem('token', res.token);
    this.tokenSignal.set(res.token);
    this.currentUser.set(res.user);
  }

  private getStoredToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem('token');
  }
}
