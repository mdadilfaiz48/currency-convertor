import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CurrencyConverterComponent } from './currency-converter.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CurrencyConverterComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('currency-convertor');
}
