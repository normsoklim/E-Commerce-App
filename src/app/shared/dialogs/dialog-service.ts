import { ComponentRef, createComponent, Injectable, Injector, EnvironmentInjector, inject } from '@angular/core';
import { LoginDialog } from './login-dialog/login-dialog';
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
}
