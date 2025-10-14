import { Injectable, makeStateKey } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { User } from '../models/user';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  getToken(): string | null {
    return this.jwtToken;
  }
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private jwtToken: string | null = null;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    const storedUser = localStorage.getItem('currentUser');
    const storedToken = localStorage.getItem('jwtToken');

    if (storedUser && storedToken) {
      try {
        this.currentUserSubject.next(JSON.parse(storedUser));
        this.jwtToken = storedToken;
      } catch (e) {
        this.clearStorage();
      }
    }
  }

  private clearStorage(): void {
    // Clear all user-related data from localStorage
    const currentUser = this.currentUserValue;
    if (currentUser) {
      localStorage.removeItem(`cart_${currentUser._id}`);
      localStorage.removeItem(`wishlist_${currentUser._id}`);
    }

    localStorage.removeItem('currentUser');
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('checkoutData');
    localStorage.removeItem('paymentInfo');

    this.currentUserSubject.next(null);
    this.jwtToken = null;
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  get isAuthenticated(): boolean {
    return !!this.currentUserValue && !!this.jwtToken;
  }

  get token(): string | null {
    return this.jwtToken;
  }

  // Fixed: Return Observable<boolean> based on current user
  isLoggedIn(): Observable<boolean> {
    return this.currentUser$.pipe(
      map(user => !!user && !!this.jwtToken)
    );
  }

  login(email: string, password: string): Observable<User> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    console.log('Attempting login with email:', email);

    return this.http.post<any>(`${environment.apiUrl}/auth/login`, { email, password }, { headers })
      .pipe(
        map(response => {
          console.log('Login successful:', response);

          // Handle different response formats
          let user: User;
          let token: string;

          if (response.user && response.token) {
            // Format: { user: {...}, token: "..." }
            user = response.user;
            token = response.token;
          } else if (response.token) {
            // Format: { token: "...", name: "...", email: "...", role: "..." }
            token = response.token;
            user = {
              _id: response._id,
              name: response.name,
              email: response.email,
              isAdmin: response.isAdmin,
              phone: response.phone || '',
              address: response.address || ''
            };
          } else {
            throw new Error('Invalid response format');
          }

          // Ensure user has a role
          if (!user.isAdmin) {
            user.isAdmin = false;
          }

          // Ensure user has phone and address properties
          if (!user.phone) {
            user.phone = 0;
          }
          if (!user.address) {
            user.address = '';
          }

          this.currentUserSubject.next(user);
          this.jwtToken = token;
          localStorage.setItem('currentUser', JSON.stringify(user));
          localStorage.setItem('jwtToken', token);

          return user;
        }),
        catchError(error => {
          console.error('Login failed:', error);

          let errorMessage = 'Login failed. Please check your credentials and try again.';

          if (error instanceof HttpErrorResponse) {
            if (error.status === 0) {
              errorMessage = 'Network error. Please check your internet connection.';
            } else if (error.status === 401) {
              errorMessage = 'Invalid email or password.';
            } else if (error.status === 500) {
              errorMessage = 'Server error. Please try again later.';
            } else if (error.error && error.error.message) {
              errorMessage = error.error.message;
            }
          }

          return throwError(() => new Error(errorMessage));
        })
      );
  }

  logout(): void {
    this.clearStorage();
    this.router.navigate(['/auth/login']);
  }

  register(userData: any): Observable<User> {
    const registrationData = {
      name: userData.name,
      email: userData.email,
      password: userData.password,
      phone: userData.phone || '',
      address: userData.address || ''
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    console.log('Attempting registration with data:', registrationData);

    return this.http.post<{ user: User, token: string }>(`${environment.apiUrl}/auth/register`, registrationData, { headers })
      .pipe(
        map(response => {
          console.log('Registration successful:', response);

          // Ensure user has all required properties
          const user: User = {
            ...response.user,
            phone: Number(response.user.phone) || 0,
            address: response.user.address || ''
          };

          this.currentUserSubject.next(user);
          this.jwtToken = response.token;
          localStorage.setItem('currentUser', JSON.stringify(user));
          localStorage.setItem('jwtToken', response.token);
          return user;
        }),
        catchError(error => {
          console.error('Registration failed:', error);

          // More detailed error logging
          if (error.error instanceof ErrorEvent) {
            console.error('Error:', error.error.message);
          } else {
            console.error(`Error Code: ${error.status}\nMessage: ${error.message}`);
            if (error.error) {
              console.error('Error details:', error.error);
            }
          }

          let errorMessage = 'Registration failed. Please try again.';
          if (error.status === 400) {
            errorMessage = 'Invalid registration data. Please check your information.';
            if (error.error && error.error.message) {
              errorMessage = error.error.message;
            }
          } else if (error.status === 500) {
            errorMessage = 'Server error. Please try again later.';
            if (error.error && error.error.message) {
              errorMessage = error.error.message;
            }
          } else if (error.status === 0) {
            errorMessage = 'Network error. Please check your connection.';
          }

          return throwError(() => new Error(errorMessage));
        })
      );
  }

  refreshToken(): Observable<string> {
    return this.http.post<{ token: string }>(`${environment.apiUrl}/auth/refresh-token`, {})
      .pipe(
        tap(response => {
          this.jwtToken = response.token;
          localStorage.setItem('jwtToken', response.token);
        }),
        map(response => response.token),
        catchError(error => {
          this.logout();
          throw error;
        })
      );
  }

  forgotPassword(email: string): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/auth/forgot-password`, { email })
      .pipe(
        catchError(error => {
          console.error('Forgot password failed:', error);
          throw error;
        })
      );
  }

  resetPassword(token: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/auth/reset-password`, { token, newPassword })
      .pipe(
        catchError(error => {
          console.error('Reset password failed:', error);
          throw error;
        })
      );
  }
 
 updateProfile(userData: any, file: File | null = null): Observable<User> {
  const token = localStorage.getItem('jwtToken');
  const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

  const formData = new FormData();
  formData.append('name', userData.name);
  formData.append('email', userData.email);
  if (userData.phone) formData.append('phone', userData.phone);
  if (userData.address) formData.append('address', userData.address);
  if (userData.password) formData.append('password', userData.password);
  if (file) formData.append('avatar', file); // ✅ safe now, file can be null

  return this.http.put<{ user: User }>(`${environment.apiUrl}/auth/profile`, formData, { headers })
    .pipe(
      map(response => {
        const updatedUser = response.user ?? response;
        this.currentUserSubject.next(updatedUser);
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        return updatedUser;
      })
    );
}


  getProfile(): Observable<User> {
    const token = localStorage.getItem('jwtToken'); // ✅ fixed
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get<{ user: User }>(`${environment.apiUrl}/auth/profile`, { headers })
      .pipe(
        map(response => response.user ?? response), // ✅ unwrap user if backend wraps it
        catchError(error => {
          console.error('Get profile failed:', error);
          return throwError(() => new Error(error.error?.message || 'Failed to fetch profile.'));
        })
      );
  }


  changePassword(currentPassword: string, newPassword: string): Observable<void> {
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.post<void>(`${environment.apiUrl}/auth/change-password`, { currentPassword, newPassword }, { headers })
      .pipe(
        catchError(error => {
          console.error('Change password failed:', error);
          throw error;
        })
      );
  }

}
