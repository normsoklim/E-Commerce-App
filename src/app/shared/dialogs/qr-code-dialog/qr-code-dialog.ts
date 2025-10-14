import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { CurrencyPipe as CustomCurrencyPipe } from '../../../shared/pipes/currency-pipe';
import { CommonModule } from '@angular/common';
import { QRCodeComponent } from 'angularx-qrcode';

@Component({
  selector: 'app-qr-code-dialog',
  standalone: true,
  imports: [MatDialogModule, CustomCurrencyPipe, CommonModule, QRCodeComponent],
  templateUrl: './qr-code-dialog.html',
  styleUrls: ['./qr-code-dialog.css']
})
export class QrCodeDialog {
  // Generate a QR code value based on order information
  qrCodeValue: string = '';
  
  constructor(
    public dialogRef: MatDialogRef<QrCodeDialog>,
    @Inject(MAT_DIALOG_DATA) public data: { orderId: string; amount: number; paymentMethod: string }
  ) {
    // Generate QR code content based on order information
    // This is a simplified version - in a real implementation, you would generate
    // a proper KHQR code with all required fields
    this.qrCodeValue = this.generateKHQRContent();
  }
  
  generateKHQRContent(): string {
    // KHQR specification follows EMV QR specification with specific Cambodian requirements
    // Format: ID(2) + Length(2) + Value(...)
    // Example format: 00020101021229340016A000000677010112345678905204000053038405406100.005802KH6013Phnom Penh62260712ORDERID00000163041A2B
    const payloadFormat = "01"; // Always "01" for standard QR
    const pointOfInitiation = "12"; // "12" for dynamic QR code (amount can be changed)
    const merchantId = "A00000067701011234567890"; // Example merchant ID (should be provided by payment provider)
    const merchantCategoryCode = "0000"; // Merchant category code
    const transactionCurrency = "840"; // Currency code (840 = USD, 116 = KHR)
    const transactionAmount = this.data.amount.toFixed(2).replace('.', ''); // Transaction amount without decimal point
    const countryCode = "KH"; // Country code for Cambodia
    const merchantName = "E-Commerce App"; // Merchant name
    const merchantCity = "Phnom Penh"; // Merchant city
    const additionalId = this.data.orderId.substring(0, 12).padEnd(12, '0'); // Additional ID (order ID)
    
    // Construct the KHQR code following EMV specification
    let qrContent = "";
    qrContent += `0002${payloadFormat}`; // Payload format indicator
    qrContent += `0102${pointOfInitiation}`; // Point of initiation method
    qrContent += `29340016${merchantId}`; // Merchant account information (globally unique)
    qrContent += `5204${merchantCategoryCode}`; // Merchant category code
    qrContent += `5303${transactionCurrency}`; // Transaction currency
    qrContent += `54${transactionAmount.length.toString().padStart(2, '0')}${transactionAmount}`; // Transaction amount
    qrContent += `5802${countryCode}`; // Country code
    qrContent += `59${merchantName.length.toString().padStart(2, '0')}${merchantName}`; // Merchant name
    qrContent += `60${merchantCity.length.toString().padStart(2, '0')}${merchantCity}`; // Merchant city
    qrContent += `62${(2 + additionalId.length).toString().padStart(2, '0')}07${additionalId}`; // Additional data field (order ID)
    // Note: In a real implementation, you would need to calculate the CRC checksum at the end (6304 + 4-digit CRC)
    // For this example, we'll add a placeholder CRC
    qrContent += `63040000`; // CRC placeholder (in real implementation, calculate actual CRC)
    
    return qrContent;
  }

  onNoClick(): void {
    this.dialogRef.close();
  }

  onPaymentCompleted(): void {
    this.dialogRef.close({ paymentCompleted: true });
  }
}