import { Component, Input } from '@angular/core';
import { DealCard } from "../../components/deal-card/deal-card";
import { NgFor, NgIf } from '@angular/common';
import { DealService} from '../../../../core/auth/services/deal-service';
import { Deal as DealModel } from '../../../../core/auth/models/deal';

export interface Deal {
  title: string;
  image: string;
  price: number;
  originalPrice: number;
  discount: number;
  expiresAt: Date;
}
@Component({
  selector: 'app-deal',
  imports: [DealCard,NgFor,NgIf],
  templateUrl: './deal.html',
  styleUrl: './deal.css'
})
export class Deal {
   deals: DealModel[] = [];
  loading = false;
  error = '';

  constructor(private dealService: DealService) {}

  ngOnInit() {
    this.loading = true;
    this.dealService.getDeals().subscribe({
      next: (data: DealModel[]) => {
        this.deals = data;
        this.loading = false;
      },
      error: () => {
        this.error = '❌ Failed to load deals';
        this.loading = false;
      }
    });
  }
}
