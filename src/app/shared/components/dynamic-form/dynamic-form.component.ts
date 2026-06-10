import { Component, Input, OnInit, ChangeDetectionStrategy, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div [formGroup]="formGroup">
      @for (field of fields; track field.name) {
        @if (isFieldVisible(field)) {
          <div style="margin-bottom: 1rem;">
            <label [for]="field.name" style="display:block; font-weight:bold;">{{ field.label }}</label>
            <input [id]="field.name" [type]="field.type" [formControlName]="field.name" style="width:100%; padding:8px;" />
          </div>
        }
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DynamicFormComponent implements OnInit {
  @Input({ required: true }) fields!: any[];
  @Input({ required: true }) formGroup!: FormGroup;
  
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.fields.forEach(f => {
      const validators = f.validators.includes('required') ? [Validators.required] : [];
      this.formGroup.addControl(f.name, new FormControl('', validators));
    });

    this.formGroup.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.fields.forEach(f => {
          if (f.visibleWhen) {
            const dependee = this.formGroup.get(f.visibleWhen.field);
            const target = this.formGroup.get(f.name);
            if (dependee && dependee.value !== f.visibleWhen.value) {
              target?.disable({ emitEvent: false });
            } else {
              target?.enable({ emitEvent: false });
            }
          }
        });
      });
  }

  public isFieldVisible(field: any): boolean {
    if (!field.visibleWhen) return true;
    return this.formGroup.get(field.visibleWhen.field)?.value === field.visibleWhen.value;
  }
}