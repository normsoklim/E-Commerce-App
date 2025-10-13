import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../envirements/envirement'; // fix typo
import { Deal } from '../models/deal';

// ✅ Use singular or plural consistently


@Injectable({
  providedIn: 'root'
})
export class DealService {
 private apiUrl = `${environment.apiUrl}/deals`;

  constructor(private http: HttpClient) {}

  getDeals(): Observable<Deal[]> {
    return this.http.get<Deal[]>(this.apiUrl);
  }
}
