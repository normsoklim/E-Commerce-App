import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, BehaviorSubject } from 'rxjs';
import { Notification } from '../models/notification';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RealNotificationService {
  private apiUrl = `${environment.apiUrl}/notifications`;
  private notificationSubject = new Subject<Notification>();
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  private notification$: Observable<Notification> = this.notificationSubject.asObservable();
  private notifications$: Observable<Notification[]> = this.notificationsSubject.asObservable();

  constructor(private http: HttpClient) {
    // Load notifications from API when service is initialized
    this.loadNotifications();
  }

  // Get notification observable for new notifications
  getNotifications(): Observable<Notification> {
    return this.notification$;
  }

  // Get all notifications observable
  getAllNotifications(): Observable<Notification[]> {
    return this.notifications$;
  }

  // Load notifications from API
  private loadNotifications(): void {
    this.getApiNotifications().subscribe({
      next: (notifications) => {
        this.notificationsSubject.next(notifications);
      },
      error: (error) => {
        console.error('Error loading notifications:', error);
      }
    });
  }

  // Get notifications from API
  getApiNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(this.apiUrl);
  }

  // Get notification by ID from API
  getNotificationById(id: string): Observable<Notification> {
    return this.http.get<Notification>(`${this.apiUrl}/${id}`);
  }

  // Mark notification as read
  markAsRead(id: string): Observable<Notification> {
    return this.http.patch<Notification>(`${this.apiUrl}/${id}/read`, {});
  }

  // Mark all notifications as read
  markAllAsRead(): Observable<any> {
    return this.http.patch(`${this.apiUrl}/read-all`, {});
  }

  // Delete notification
  deleteNotification(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // Create a new notification (for internal use)
  createNotification(notification: Omit<Notification, 'id'>): Observable<Notification> {
    return this.http.post<Notification>(this.apiUrl, notification);
  }

  // Add a notification to the local subject (for UI updates)
  addNotification(notification: Notification): void {
    // Generate ID if not provided
    if (!notification.id) {
      notification.id = this.generateId();
    }
    
    // Ensure dismissible is set
    if (notification.dismissible === undefined) {
      notification.dismissible = true;
    }
    
    // Clone the notification to avoid reference issues
    const notificationClone = { ...notification };
    this.notificationSubject.next(notificationClone);
    
    // Add to local list as well
    const currentNotifications = this.notificationsSubject.value;
    this.notificationsSubject.next([...currentNotifications, notificationClone]);
  }

  // Generate unique ID for notification
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Poll for new notifications (optional - can be used if WebSocket is not available)
  startPolling(interval: number = 30000): void { // Default to 30 seconds
    setInterval(() => {
      this.loadNotifications();
    }, interval);
  }
}