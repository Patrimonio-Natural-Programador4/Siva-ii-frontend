import { ConfigOption } from '@ngx-formly/core';
import { TranslateService } from '@ngx-translate/core';
import { FormlyFieldCombobox } from './formly-templates';
import {
  FormlyFieldDate,
  FormlyFieldStandardInput,
  FormlyFieldStandardRadio,
  FormlyFieldStandardSelect,
  FormlyFieldStandardTextarea,
  FormlyFieldWysiwyg,
} from './formly-types';
import { FormlyWrapperCard, FormlyWrapperDiv, FormlyWrapperStandardField } from './formly-wrappers';

export function formlyConfigFactory(translate: TranslateService): ConfigOption {
  return {
    types: [
      {
        name: 'standard-input',
        component: FormlyFieldStandardInput,
        wrappers: ['standard-field'],
      },
      {
        name: 'standard-textarea',
        component: FormlyFieldStandardTextarea,
        wrappers: ['standard-field'],
      },
      {
        name: 'standard-select',
        component: FormlyFieldStandardSelect,
        wrappers: ['standard-field'],
      },
      {
        name: 'standard-radio',
        component: FormlyFieldStandardRadio,
        wrappers: ['standard-field'],
      },
      {
        name: 'combobox',
        component: FormlyFieldCombobox,
        wrappers: ['form-field'],
      },
      {
        name: 'wysiwyg',
        component: FormlyFieldWysiwyg,
        wrappers: ['standard-field'],
      },
      {
        name: 'date',
        component: FormlyFieldDate,
        wrappers: ['standard-field'],
      },
    ],
    wrappers: [
      { name: 'standard-field', component: FormlyWrapperStandardField },
      { name: 'card', component: FormlyWrapperCard },
      { name: 'div', component: FormlyWrapperDiv },
    ],
    validators: [],
    validationMessages: [
      {
        name: 'required',
        message: (err, field) => translate.stream('validation.required'),
      },
      {
        name: 'min',
        message: (err, field) => translate.stream('validation.min', { number: field.props?.min }),
      },
      {
        name: 'max',
        message: (err, field) => translate.stream('validation.max', { number: field.props?.max }),
      },
      {
        name: 'minLength',
        message: (err, field) =>
          translate.stream('validation.min_length', { number: field.props?.minLength }),
      },
      {
        name: 'maxLength',
        message: (err, field) =>
          translate.stream('validation.max_length', { number: field.props?.maxLength }),
      },
    ],
  };
}
