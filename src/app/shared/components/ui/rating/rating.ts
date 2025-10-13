import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-rating',
  imports: [NgFor,NgIf,NgClass],
  templateUrl: './rating.html',
  styleUrl: './rating.css'
})
export class Rating {
  @Input() rating: number = 0;
  @Input() maxRating: number = 5;
  @Input() showValue: boolean = false;
  
  stars: number[] = [];
  
  ngOnChanges(): void {
    this.stars = Array(this.maxRating).fill(0).map((_, i) => i + 1);
  }
  
  isHalfStar(starPosition: number): boolean {
    const diff = this.rating - starPosition + 1;
    return diff > 0 && diff < 1;
  }
  
}
