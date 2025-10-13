import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'safeRating' // <--- must match the template
})
export class SafeRatingPipe implements PipeTransform {
  transform(value: any): number {
    const rating = Number(value);
    if (isNaN(rating) || rating < 0) return 0;
    if (rating > 5) return 5;
    return rating;
  }
}
