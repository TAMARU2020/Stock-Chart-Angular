import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';

export interface StockData {
  symbol: string;
  prices: { date: string; price: number }[];
  color: string;
}

@Injectable({
  providedIn: 'root'//השירות יהיה זמין בכל אפליקציה
})
export class StockService {
  constructor(private http: HttpClient) {}//הזרקה

  //פונקציה שמביאה את המידע
  getStockPrices(symbols: string[], range: 'week' | 'month' | '3months'): Observable<StockData[]> {
    const days = this.getDaysForRange(range);

    const requests = symbols.map((symbol, index) =>
      this.http.get<any>(`https://localhost:7103/api/stock/history/${symbol}?days=${days}`).pipe(
        map(response => ({
          symbol,
          prices: response.prices.map((p: any) => ({
            date: p.date,
            price: +p.closingPrice // המרה למספר
          })),
          color: this.getColorForSymbol(symbol)
        }))
      )
    );

    return forkJoin(requests);
  }

  private getDaysForRange(range: 'week' | 'month' | '3months'): number {
    switch (range) {
      case 'week': return 7;
      case 'month': return 30;
      case '3months': return 90;
      default: return 7;
    }
  }

  private getColorForSymbol(symbol: string): string {
    const colorMap: { [key: string]: string } = {
      AAPL: 'blue',
      MSFT: 'red',
      GOOGL: 'green'
    };
    return colorMap[symbol] || 'purple';
  }
}
