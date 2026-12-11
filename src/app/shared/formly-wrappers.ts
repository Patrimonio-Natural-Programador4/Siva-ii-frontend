import { Component } from '@angular/core';
import { FieldWrapper, FormlyModule } from '@ngx-formly/core';

@Component({
  selector: 'formly-wrapper-standard-field',
  template: `
    <div class="mb-3">
      @if (props.label) {
        <label [attr.for]="id" class="form-label">
          {{ props.label }}{{ props.required ? '*' : '' }}
        </label>
      }
      <ng-container #fieldComponent />
      @if (showError) {
        <div class="invalid-feedback d-block">
          @if (formControl.hasError('required')) {
            <span class="text-danger">Este campo es requerido.</span>
          } @else {
            <span class="text-danger">
              <formly-validation-message [field]="field" />
            </span>
          }
        </div>
      }
    </div>
  `,
  imports: [FormlyModule],
})
export class FormlyWrapperStandardField extends FieldWrapper {}

@Component({
  selector: 'formly-wrapper-card',
  template: `
    <div class="card">
      <h3 class="card-header">{{ props.label }}</h3>
      <div class="card-body">
        <ng-container #fieldComponent />
      </div>
    </div>
  `,
})
export class FormlyWrapperCard extends FieldWrapper {}

@Component({
  selector: 'formly-wrapper-div',
  template: `
    <div>
      <ng-container #fieldComponent />
    </div>
  `,
})
export class FormlyWrapperDiv extends FieldWrapper {}
