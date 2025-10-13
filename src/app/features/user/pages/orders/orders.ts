import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-orders',
  imports: [NgClass,NgFor,RouterLink,NgIf],
  standalone:true,
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class Orders {
  orders = [
    {
      id: 'ORD-001',
      date: '2023-06-15',
      status: 'Delivered',
      total: 129.99,
      items: 3,
      image: 'https://picsum.photos/seed/product1/80/80.jpg'
    },
    {
      id: 'ORD-002',
      date: '2023-06-10',
      status: 'Shipped',
      total: 79.99,
      items: 2,
      image: 'https://picsum.photos/seed/product2/80/80.jpg'
    },
    {
      id: 'ORD-003',
      date: '2023-06-05',
      status: 'Processing',
      total: 199.99,
      items: 4,
      image: 'https://picsum.photos/seed/product3/80/80.jpg'
    },
     {
      id: 'ORD-001',
      date: '2023-06-15',
      status: 'Delivered',
      total: 129.99,
      items: 3,
      image: 'https://picsum.photos/seed/product1/80/80.jpg'
    },
    {
      id: 'ORD-002',
      date: '2023-06-10',
      status: 'Shipped',
      total: 79.99,
      items: 2,
      image: 'https://picsum.photos/seed/product2/80/80.jpg'
    },
    {
      id: 'ORD-003',
      date: '2023-06-05',
      status: 'Processing',
      total: 199.99,
      items: 4,
      image: 'https://picsum.photos/seed/product3/80/80.jpg'
    }
  ];

  ngOnInit(): void {}
}
