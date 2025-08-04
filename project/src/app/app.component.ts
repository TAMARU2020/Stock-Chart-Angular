import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgChartsModule } from 'ng2-charts';
import { StockGraphComponent  } from '../app/components/stock-graph/stock-graph.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NgChartsModule,StockGraphComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'] 
})
export class AppComponent {
  title = 'project';
}
