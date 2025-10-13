import { NgIf } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-countdown-timer',
  imports: [NgIf],
  templateUrl: './countdown-timer.html',
  styleUrl: './countdown-timer.css'
})
export class CountdownTimer {
   @Input() endTime?: Date | string; // <-- allow Date or string
  private intervalId: any;
  timeLeft: string | null = null;

  ngOnInit() {
    if (!this.endTime) return; // ✅ guard against undefined

    // Convert string to Date if necessary
    const end = typeof this.endTime === 'string' ? new Date(this.endTime) : this.endTime;

    this.updateTime(end);
    this.intervalId = setInterval(() => this.updateTime(end), 1000);
  }

  private updateTime(end: Date) {
    if (!end) return;

    const diff = end.getTime() - Date.now();
    if (diff <= 0) {
      this.timeLeft = null;
      clearInterval(this.intervalId);
      return;
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    this.timeLeft = `${hours}h ${minutes}m ${seconds}s`;
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }
}
