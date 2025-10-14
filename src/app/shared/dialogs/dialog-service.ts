import { ComponentRef, createComponent, Injectable, Injector, EnvironmentInjector, inject } from '@angular/core';
import { LoginDialog } from './login-dialog/login-dialog';
import { QrCodeDialog } from './qr-code-dialog/qr-code-dialog';
import { MatDialog } from '@angular/material/dialog';

@Injectable({
  providedIn: 'root'
})
export class DialogService {
  private dialog = inject(MatDialog);

  openLogin() {
    const ref = this.dialog.open(LoginDialog, {
      panelClass: 'custom-login-dialog',
      width: '400px',
      disableClose: true,
      enterAnimationDuration: '300ms',
      exitAnimationDuration: '200ms'
    });
    return ref.afterClosed().toPromise();
  }

  openQrCodeDialog(data: { orderId: string; amount: number; paymentMethod: string }) {
    const ref = this.dialog.open(QrCodeDialog, {
      panelClass: 'qr-code-dialog-container',
      width: '500px',
      data: data,
      enterAnimationDuration: '300ms',
      exitAnimationDuration: '200ms'
    });
    return ref;
  }
}
