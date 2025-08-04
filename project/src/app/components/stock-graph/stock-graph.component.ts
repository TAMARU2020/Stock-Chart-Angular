import { Component, OnInit } from '@angular/core';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { StockService, StockData } from '../../services/stock.service';
import { CommonModule } from '@angular/common';
import { NgChartsModule } from 'ng2-charts';
import { BaseChartDirective } from 'ng2-charts';
import { ViewChild, ElementRef } from '@angular/core';

@Component({
  standalone: true,
  selector: 'app-stock-graph',
  templateUrl: './stock-graph.component.html',
  styleUrls: ['./stock-graph.component.css'],
  imports: [CommonModule, NgChartsModule]
})
export class StockGraphComponent implements OnInit {
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;
  @ViewChild('canvasRef', { static: false }) canvasRef?: ElementRef;

  symbols = ['AAPL', 'MSFT', 'GOOGL'];
  //symbols = ['MOCK'];
  selectedRange: 'week' | 'month' | '3months' = 'week';

  public graphData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: []
  };

  public graphOptions: ChartOptions<'line'> = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },//המקרא יופיע מעל הגרף
      tooltip: {
        enabled: true,//ריחוף עכבר מציג מידע על ערכים בגרף????
        callbacks: {
          label: function (context) {
            return `מחיר: ₪${context.raw}`; // תצוגת מחיר עם תווית
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: '#cccccc', // צבע הפסים האופקיים
          lineWidth: 1.5, // עובי הפסים האופקיים
        },
        ticks: {
          font: {
            size: 14, // גודל הפונט של המספרים בציר ה-X
            weight: 'bold', // משקל הפונט
          },
          color: '#333', // צבע המספרים בציר ה-X
        },
      },
      y: {
        grid: {
          color: '#cccccc', // צבע הפסים האנכיים
          lineWidth: 1.5, // עובי הפסים האנכיים
        },
        ticks: {
          font: {
            size: 14, // גודל הפונט של המספרים בציר ה-Y
            weight: 'bold', // משקל הפונט
          },
          color: '#333', // צבע המספרים בציר ה-Y
        },
      }
    }
  };

  //הזרקה
  constructor(private stockService: StockService) { }

  ngOnInit(): void {
    setTimeout(() => this.loadData(), 0); // דוחה את ההרצה כדי שה־View יטען קודם
  }

  //פונקציה שנטענת נתוני המניות ומבנה אותם לגרף
  loadData(): void {
    //שליפת נתונים מהשרת
    this.stockService.getStockPrices(this.symbols, this.selectedRange).subscribe((stocks: StockData[]) => {
      const allDates = stocks[0]?.prices.map(p => p.date) || [];
      this.graphData.labels = allDates.reverse(); // הפיכת התאריכים לסדר הפוך

      const chartInstance = this.chart?.chart;
      const ctx = chartInstance?.ctx;

      const colorMap: { [symbol: string]: string } = {
        'AAPL': '#FF0000',  // אדום
        'MSFT': '#0000FF',  // כחול
        'GOOGL': '#00AA00'  // ירוק
      };

      this.graphData.datasets = stocks.map(stock => {
        const safeColor = this.getSafeHexColor(colorMap[stock.symbol] || '#000000');//צבע מילוי הגרף
        let backgroundColor: string | CanvasGradient = this.addAlphaToHexColor(safeColor, '44'); // חצי שקופה

        if (ctx) {
          const gradient = ctx.createLinearGradient(0, 0, 0, 400);
          gradient.addColorStop(0, this.addAlphaToHexColor(safeColor, '88')); // צבע מלא יותר למעלה
          gradient.addColorStop(1, this.addAlphaToHexColor(safeColor, '00')); // שקוף לגמרי למטה
          backgroundColor = gradient;
        }

        return {
          data: stock.prices.map(p => p.price).reverse(),
          label: stock.symbol,
          borderColor: safeColor,
          backgroundColor: backgroundColor,
          tension: 0.4,
          fill: true
        };
      });

      this.chart?.update();
    });
  }

  private getSafeHexColor(color: string): string {
    return /^#[0-9A-Fa-f]{6}$/.test(color) ? color : '#000000';
  }

  private addAlphaToHexColor(color: string, alphaHex: string): string {
    const safeColor = this.getSafeHexColor(color);
    return safeColor + alphaHex;
  }


  changeRange(range: 'week' | 'month' | '3months') {
    this.selectedRange = range;
    this.loadData();
  }

  hexToRgba(hex: string, alpha: number): string {
    const bigint = parseInt(hex.replace('#', ''), 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

}


