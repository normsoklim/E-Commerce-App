import { Component } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-user-layout',
  imports: [RouterLink,NgIf,RouterOutlet],
  templateUrl:'./user-layout.html',
  styleUrl: './user-layout.css'
  
})
export class UserLayout {
   activeTab: string = 'orders';
  
  setActiveTab(tab: string) {
    this.activeTab = tab;
  }
}
