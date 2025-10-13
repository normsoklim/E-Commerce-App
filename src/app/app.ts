import { Component, ViewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from "./shared/components/layout/header/header";
import { Footer } from "./shared/components/layout/footer/footer";
import { ProductList } from './features/product/page/product-list/product-list';
import { Sidebar } from "./shared/components/layout/sidebar/sidebar";
import { BackgroundAnimation } from "./components/background-animation/background-animation";
import { NotificationComponent } from "./components/notification/notification";

import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, BackgroundAnimation, NotificationComponent, MatDialogModule,
     MatButtonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'e-commerce-app';
   @ViewChild(ProductList) productList!: ProductList;
  onFilterChange(filters: any) {
    console.log('Filters applied:', filters);
    // You can pass this to a service or store it in state
  }
}
