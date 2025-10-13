import { Component, OnInit, OnDestroy } from '@angular/core';
import { NotificationService} from '../../core/auth/services/notification';
import { Notification } from '../../core/auth/models/notification';
import { Subscription } from 'rxjs';
import { NgClass, NgIf, NgFor, DatePipe } from '@angular/common';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [NgClass, NgIf, NgFor, DatePipe],
  templateUrl: './notification.html',
  styleUrls: ['./notification.css']
})
export class NotificationComponent implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  subscription: Subscription | undefined;

  constructor(private notificationService: NotificationService) { }

  ngOnInit(): void {
    // Subscribe to real-time notifications
    this.subscription = this.notificationService.getNotifications()
      .subscribe(notification => {
        // Add timestamp to the notification if it doesn't have one
        const notificationWithTimestamp = {
          ...notification,
          timestamp: new Date()
        };
        this.addNotification(notificationWithTimestamp);
      });

    // Load existing notifications from API
    this.notificationService.getApiNotifications().subscribe(apiNotifications => {
      // Add API notifications to our local list
      apiNotifications.forEach(notification => {
        // Add timestamp to the notification if it doesn't have one
        const notificationWithTimestamp = {
          ...notification,
          timestamp: new Date()
        };
        this.addNotification(notificationWithTimestamp);
      });
    });
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  addNotification(notification: Notification): void {
    // Check if notification already exists to avoid duplicates
    const exists = this.notifications.some(n => n.id === notification.id);
    if (exists) {
      return;
    }

    // Add the notification to the array
    this.notifications.push(notification);
    
    // Auto remove notification after duration
    if (notification.duration) {
      setTimeout(() => {
        this.removeNotification(notification.id || '');
      }, notification.duration);
    }
  }

  removeNotification(id: string): void {
    // Remove from local array
    this.notifications = this.notifications.filter(n => n.id !== id);

    // Also mark as read in the API
    this.notificationService.markAsRead(id).subscribe({
      error: (error) => {
        console.error('Error marking notification as read:', error);
      }
    });
  }

  dismissNotification(notification: Notification): void {
    // Mark as read in the API
    this.notificationService.markAsRead(notification.id!).subscribe({
      next: () => {
        // Remove from local array
        this.notifications = this.notifications.filter(n => n.id !== notification.id);
      },
      error: (error) => {
        console.error('Error dismissing notification:', error);
        // Still remove from local array even if API call fails
        this.notifications = this.notifications.filter(n => n.id !== notification.id);
      }
    });
  }

  getNotificationClass(type: string): string {
    switch (type) {
      case 'success':
        return 'alert-success';
      case 'error':
        return 'alert-danger';
      case 'warning':
        return 'alert-warning';
      case 'info':
      default:
        return 'alert-info';
    }
  }

  getNotificationIcon(type: string): string {
    switch (type) {
      case 'success':
        return 'fas fa-check-circle';
      case 'error':
        return 'fas fa-exclamation-circle';
      case 'warning':
        return 'fas fa-exclamation-triangle';
      case 'info':
      default:
        return 'fas fa-info-circle';
    }
  }
}
