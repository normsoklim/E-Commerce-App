import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { Notification } from '../models/notification';
import { RealNotificationService } from './real-notification-service';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationSubject = new Subject<Notification>();
  private notification$: Observable<Notification> = this.notificationSubject.asObservable();

  constructor(private realNotificationService: RealNotificationService) {
    // Subscribe to real notifications from API and forward them to local subject
    this.realNotificationService.getNotifications().subscribe(notification => {
      this.notificationSubject.next(notification);
    });
  }

  // Get notification observable
  getNotifications(): Observable<Notification> {
    return this.notification$;
  }

  // Show success notification
  showSuccess(message: string, duration: number = 3000): void {
    this.show({
      message,
      type: 'success',
      duration,
      dismissible: true
    });
  }

  // Show error notification
  showError(message: string, duration: number = 5000): void {
    this.show({
      message,
      type: 'error',
      duration,
      dismissible: true
    });
  }

  // Show info notification
  showInfo(message: string, duration: number = 3000): void {
    this.show({
      message,
      type: 'info',
      duration,
      dismissible: true
    });
  }

  // Show warning notification
  showWarning(message: string, duration: number = 4000): void {
    this.show({
      message,
      type: 'warning',
      duration,
      dismissible: true
    });
  }

  // Show notification
  private show(notification: Notification): void {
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
    
    // Also add to real notification service to sync with API
    this.realNotificationService.addNotification(notificationClone);
  }

  // Get all notifications from API
  getAllNotifications(): Observable<Notification[]> {
    return this.realNotificationService.getAllNotifications();
  }

  // Get notifications from API
  getApiNotifications(): Observable<Notification[]> {
    return this.realNotificationService.getApiNotifications();
  }

  // Mark notification as read
  markAsRead(id: string): Observable<Notification> {
    return this.realNotificationService.markAsRead(id);
  }

  // Mark all notifications as read
  markAllAsRead(): Observable<any> {
    return this.realNotificationService.markAllAsRead();
  }

  // Delete notification
  deleteNotification(id: string): Observable<any> {
    return this.realNotificationService.deleteNotification(id);
  }

  // Generate unique ID for notification
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Test method to verify notification API connection
  testNotificationConnection(): Observable<Notification[]> {
    return this.realNotificationService.getApiNotifications();
  }
}



