import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { AngularEditorConfig, AngularEditorModule } from '@kolkov/angular-editor';
import { NgSelectModule } from '@ng-select/ng-select';
import { FieldType, FieldTypeConfig, FormlyModule } from '@ngx-formly/core';
import { DynamicFormFieldOption } from 'src/app/models/dynamic-form';

@Component({
  selector: 'formly-field-standard-input',
  template: `
    <input
      [id]="id"
      [type]="props.type || 'text'"
      class="form-control"
      [formControl]="formControl"
      [formlyAttributes]="field"
      [placeholder]="props.placeholder ?? ''"
      [class.is-invalid]="showError"
    />
  `,
  imports: [ReactiveFormsModule, FormlyModule],
})
export class FormlyFieldStandardInput extends FieldType<FieldTypeConfig> {}

@Component({
  selector: 'formly-field-standard-textarea',
  template: `
    <textarea
      [id]="id"
      class="form-control"
      [rows]="props.rows ?? 3"
      [formControl]="formControl"
      [formlyAttributes]="field"
      [placeholder]="props.placeholder ?? ''"
      [class.is-invalid]="showError"
    ></textarea>
  `,
  imports: [ReactiveFormsModule, FormlyModule],
})
export class FormlyFieldStandardTextarea extends FieldType<FieldTypeConfig> {}

@Component({
  selector: 'formly-field-standard-select',
  template: `
    <ng-select
      class="siva-ng-select"
      [labelForId]="id"
      [items]="selectOptions"
      bindLabel="label"
      bindValue="value"
      [formControl]="formControl"
      [formlyAttributes]="field"
      [placeholder]="props.placeholder || 'Seleccione una opción'"
      notFoundText="Sin resultados"
      appendTo="body"
      [searchable]="true"
      [clearable]="!props.required"
      [class.is-invalid]="showError"
    />
  `,
  imports: [ReactiveFormsModule, FormlyModule, NgSelectModule],
})
export class FormlyFieldStandardSelect extends FieldType<FieldTypeConfig> {
  get selectOptions(): DynamicFormFieldOption[] {
    return Array.isArray(this.props.options)
      ? (this.props.options as DynamicFormFieldOption[])
      : [];
  }
}

@Component({
  selector: 'formly-field-standard-radio',
  template: `
    <div class="standard-radio-group">
      @for (option of radioOptions; track $index) {
        <div class="standard-radio-option">
          <input
            type="radio"
            [id]="id + '_' + $index"
            [name]="id"
            [value]="option.value"
            [formControl]="formControl"
            [formlyAttributes]="field"
          />
          <label [attr.for]="id + '_' + $index">{{ option.label }}</label>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .standard-radio-group {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
        padding-top: 0.25rem;
      }

      .standard-radio-option {
        display: inline-flex;
        gap: 0.375rem;
        align-items: center;
      }

      .standard-radio-option label {
        margin-bottom: 0;
        font-size: 0.875rem;
        color: #212529;
        cursor: pointer;
      }
    `,
  ],
  imports: [ReactiveFormsModule, FormlyModule],
})
export class FormlyFieldStandardRadio extends FieldType<FieldTypeConfig> {
  get radioOptions(): DynamicFormFieldOption[] {
    return Array.isArray(this.props.options)
      ? (this.props.options as DynamicFormFieldOption[])
      : [];
  }
}

@Component({
  selector: 'formly-field-date',
  template: `
    <input
      [id]="id"
      type="date"
      class="form-control"
      [formControl]="formControl"
      [formlyAttributes]="field"
      [class.is-invalid]="showError"
    />
  `,
  imports: [ReactiveFormsModule, FormlyModule],
})
export class FormlyFieldDate extends FieldType<FieldTypeConfig> {}

@Component({
  selector: 'formly-field-wysiwyg',
  template: `
    <angular-editor
      [id]="id"
      [formControl]="formControl"
      [config]="editorConfig"
      [class.is-invalid]="showError"
    />
  `,
  imports: [ReactiveFormsModule, AngularEditorModule],
})
export class FormlyFieldWysiwyg extends FieldType<FieldTypeConfig> {
  get editorConfig(): AngularEditorConfig {
    return {
      editable: !this.props.disabled,
      minHeight: '120px',
      placeholder: this.props.placeholder ?? '',
      // Keep only: undo, redo, bold, italic, underline, justify*, ordered/unordered list.
      toolbarHiddenButtons: [
        ['strikeThrough', 'subscript', 'superscript'],
        ['heading', 'fontName', 'fontSize', 'textColor', 'backgroundColor', 'customClasses'],
        ['indent', 'outdent', 'removeFormat'],
        ['insertHorizontalRule', 'insertImage', 'insertVideo'],
        ['link', 'unlink'],
        ['toggleEditorMode'],
      ],
    };
  }
}
