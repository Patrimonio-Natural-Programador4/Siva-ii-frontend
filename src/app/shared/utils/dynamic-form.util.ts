import { DynamicFormField, DynamicFormFieldValue } from 'src/app/models/dynamic-form';
import { FormlyFieldConfig } from '@ngx-formly/core';

const FIELD_TYPE_MAP: Record<string, string> = {
  text: 'standard-input',
  number: 'standard-input',
  email: 'standard-input',
  textarea: 'standard-textarea',
  select: 'standard-select',
  wysiwyg: 'wysiwyg',
  date: 'date',
  radio: 'standard-radio',
};

export function mapDynamicFieldsToFormly(fields: DynamicFormField[]): FormlyFieldConfig[] {
  return [
    {
      fieldGroupClassName: 'row',
      fieldGroup: fields.map(field => ({
        key: field.name,
        type: FIELD_TYPE_MAP[field.type] ?? field.type,
        className: field.type === 'wysiwyg' || field.type === 'textarea' ? 'col-12' : 'col-md-4',
        hide: field.visible === false,
        ...(field.type === 'select' ? { defaultValue: null } : {}),
        props: {
          label: field.label,
          type: field.type === 'number' || field.type === 'email' ? field.type : 'text',
          required: !!field.required,
          disabled: !!field.disabled,
          options: field.options,
        },
      })),
    },
  ];
}

export function mapDynamicModelToFormValues(
  fields: DynamicFormField[],
  model: Record<string, unknown>
): DynamicFormFieldValue[] {
  return fields.map(field => {
    const value = model[field.name];
    const option = field.options?.find(o => o.value === value);

    return {
      id: field.id,
      name: field.name,
      value,
      value_text: option?.label,
    };
  });
}
