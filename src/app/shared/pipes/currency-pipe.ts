import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'customCurrency'
})

export class CurrencyPipe implements PipeTransform {

   transform(amount: number, currencyCode?: string, rate?: number, rounding?: 'up' | 'down'): string {
    // Default to KHR if no currency code provided
    const currCode = currencyCode || 'KHR';
    // Default to 1 if no rate provided
    const exchangeRate = rate || 1;
    
    // Step 1: Calculate total amount
    const totalAmount = amount * exchangeRate;
    let finalAmount = totalAmount;
    
    // Step 2: Apply rounding if specified
    if (rounding === 'up') {
      // Round UP to nearest 100 (4193 → 4200, 4100 → 4100)s
      finalAmount = Math.ceil(totalAmount / 100) * 100;
      
    } else if (rounding === 'down') {
      // Round DOWN to nearest 100 (4193 → 4100, 4200 → 4200)
      finalAmount = Math.floor(totalAmount / 100) * 100;
      
    } else {
      // No rounding specified - keep original amount
      finalAmount = totalAmount;
    }
    
    // Step 3: Format with appropriate currency symbol and commas
    switch (currCode.toUpperCase()) {
      case 'USD':
        return '$' + finalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      case 'KHR':
        return '៛' + finalAmount.toLocaleString();
      default:
        return finalAmount.toLocaleString() + ' ' + currCode;
    }
  }
}
