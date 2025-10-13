import { Component } from '@angular/core';
import { notificationService} from '../../core/auth/services/notification';
import { Notification } from '../../core/auth/models/notification';
import { Subscription } from 'rxjs';
import { NgClass, NgIf } from '@angular/common';
@Component({
  selector: 'app-notification',
  imports: [NgClass, NgIf],
  templateUrl: './notification.html',
  styleUrls: ['./notification.css']
})
export class NotificationComponent {
  notifications: Notification[] = [];
  subscription: Subscription | undefined;

  constructor(private notificationService: notificationService) { }

  ngOnInit(): void {
    this.subscription = this.notificationService.getNotifications()
      .subscribe(notification => {
        this.addNotification(notification);
      });
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  addNotification(notification: Notification): void {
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
    this.notifications = this.notifications.filter(n => n.id !== id);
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
