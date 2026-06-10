import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'totalCalculator',
})
export class TotalCalculatorPipe implements PipeTransform {
  transform(value: unknown, ...args: unknown[]): unknown {
    return null;
  }
}
