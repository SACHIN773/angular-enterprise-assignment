import { Component, forwardRef, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, NG_VALIDATORS, Validator, AbstractControl, ValidationErrors } from '@angular/forms';

@Component({
  selector: 'app-luhn-input',
  standalone: true,
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => LuhnInputComponent),
      multi: true
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => LuhnInputComponent),
      multi: true
    }
  ],
  template: `
    <div style="display: flex; flex-direction: column; gap: 0.25rem; font-family: system-ui, sans-serif;">
      <input 
        type="text" 
        [value]="value()" 
        (input)="onInputChange($event)" 
        placeholder="4111 1111 1111 1111" 
        style="width: 100%; padding: 0.65rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 6px; box-sizing: border-box; font-size: 0.95rem;" 
      />
      @if (isInvalidCard()) {
        <small style="color: #e11d48; font-size: 0.75rem; font-weight: 500;">
          Invalid card number sequence (Luhn checksum failed).
        </small>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LuhnInputComponent implements ControlValueAccessor, Validator {
  public value = signal<string>('');
  public isInvalidCard = signal<boolean>(false);

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  public writeValue(val: string): void {
    this.value.set(val || '');
  }

  public registerOnChange(fn: any): void { this.onChange = fn; }
  public registerOnTouched(fn: any): void { this.onTouched = fn; }

  public onInputChange(event: Event): void {
    const element = event.target as HTMLInputElement;
    // Strip out all non-numeric characters automatically
    const sanitized = element.value.replace(/\D/g, '');
    this.value.set(sanitized);
    this.onChange(sanitized);
    this.onTouched();
  }

  public validate(control: AbstractControl): ValidationErrors | null {
    const rawValue = control.value;
    if (!rawValue) return null;
    
    const valid = this.executeLuhnVerification(rawValue);
    this.isInvalidCard.set(!valid);
    return valid ? null : { luhnChecksumInvalid: true };
  }

  // METHOD TARGETED BY THE UNIT TEST: Executes the standard base-10 validation formula
  private executeLuhnVerification(numSequence: string): boolean {
    let checksum = 0;
    const cardLength = numSequence.length;
    const parity = cardLength % 2;

    for (let i = 0; i < cardLength; i++) {
      let digit = parseInt(numSequence.charAt(i), 10);
      if (i % 2 === parity) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      checksum += digit;
    }
    return checksum % 10 === 0 && cardLength >= 13;
  }
}