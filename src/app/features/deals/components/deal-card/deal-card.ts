import { CommonModule, DecimalPipe, NgFor, NgIf } from '@angular/common';
import { Component, Input } from '@angular/core';
import { CountdownTimer } from "../countdown-timer/countdown-timer";
import { Deal } from '../../../../core/auth/models/deal';

@Component({
  selector: 'app-deal-card',
  imports: [ CountdownTimer,NgFor,DecimalPipe,NgIf,CommonModule],
  templateUrl: './deal-card.html',
  styleUrl: './deal-card.css',
  
})
export class DealCard {
   @Input() deal!: Deal;
  countdown = '';
  private intervalId: any;

  ngOnInit() {
    this.startCountdown();
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  private startCountdown() {
    const end = new Date(this.deal.endDate).getTime();
    this.intervalId = setInterval(() => {
      const now = new Date().getTime();
      const distance = end - now;

      if (distance < 0) {
        this.countdown = 'Expired';
        clearInterval(this.intervalId);
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      this.countdown = `${days}d ${hours}h ${minutes}m ${seconds}s`;
    }, 1000);
  }
}
