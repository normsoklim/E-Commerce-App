import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { Notification } from '../models/notification';

@Injectable({
  providedIn: 'root'
})
export class notificationService {
  private notificationSubject = new Subject<Notification>();
  private notification$: Observable<Notification> = this.notificationSubject.asObservable();

  constructor() { }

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
  }

  // Generate unique ID for notification
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}



