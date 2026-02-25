import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { catchError, finalize } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-currency-converter',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './currency-converter.component.html',
  styleUrls: ['./currency-converter.component.css']
})
export class CurrencyConverterComponent implements OnInit {
  currencies: string[] = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'SEK', 'NZD'];
  
  amount = 1;
  fromCurrency = 'USD';
  toCurrency = 'EUR';
  convertedAmount = 0;
  exchangeRate = 0;
  
  isLoading = false;
  hasError = false;
  
  rates: { [key: string]: number } = {};
  
  isDarkMode = true;
  
  // 3D Tilt properties
  tiltX = 0;
  tiltY = 0;
  
  constructor(private http: HttpClient) {}
  
  ngOnInit() {
    this.fetchRates();
  }
  
  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
  }
  
  fetchRates() {
    this.isLoading = true;
    this.hasError = false;
    this.http.get<any>(`https://open.er-api.com/v6/latest/${this.fromCurrency}`)
      .pipe(
        catchError(err => {
          this.hasError = true;
          return of(null);
        }),
        finalize(() => {
          this.isLoading = false;
        })
      )
      .subscribe(res => {
        if (res && res.rates) {
          this.rates = res.rates;
          
          // Ensure both selected currencies are in the fetched list
          const fetchedCurrencies = Object.keys(this.rates);
          if (fetchedCurrencies.length > 0) {
              this.currencies = fetchedCurrencies;
              if (!this.currencies.includes(this.toCurrency)) {
                  this.toCurrency = this.currencies[0] === this.fromCurrency ? this.currencies[1] : this.currencies[0];
              }
          }
          this.calculate();
        }
      });
  }
  
  calculate() {
    if (this.rates && this.rates[this.toCurrency]) {
      this.exchangeRate = this.rates[this.toCurrency];
      this.convertedAmount = this.amount * this.exchangeRate;
    }
  }
  
  onAmountChange() {
    this.calculate();
  }
  
  onFromCurrencyChange() {
    this.fetchRates();
  }
  
  onToCurrencyChange() {
    this.calculate();
  }
  
  swapCurrencies() {
    const temp = this.fromCurrency;
    this.fromCurrency = this.toCurrency;
    this.toCurrency = temp;
    // We must fetch new rates because the base currency has changed
    this.fetchRates();
  }
  
  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    // Only apply tilt on desktop, ensure width is big enough
    if (window.innerWidth < 768) {
      this.tiltX = 0;
      this.tiltY = 0;
      return;
    }
    const x = event.clientX;
    const y = event.clientY;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    
    // Calculate tilt angles based on mouse distance from center
    this.tiltY = ((x - centerX) / centerX) * 8;
    this.tiltX = -((y - centerY) / centerY) * 8;
  }
}
