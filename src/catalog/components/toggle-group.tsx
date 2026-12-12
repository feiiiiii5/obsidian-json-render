import { useBoundProp } from '@json-render/react';
import { useState } from 'react';
import { z } from 'zod';
import { defineComponent } from '../define-component';
import { ToggleGroup as ToggleGroupPrimitive, ToggleGroupItem } from '../ui/toggle-group';

type ToggleValue = string | string[];

export const ToggleGroup = defineComponent({
  props: z.object({
    items: z.array(
      z.object({
        label: z.string(),
        value: z.string(),
      }),
    ),
    type: z.enum(['single', 'multiple']).nullable(),
    value: z.union([z.string(), z.array(z.string())]).nullable(),
  }),
  events: ['change'],
  description:
    "Group of toggle buttons. Bind value with { $bindState }: a string for 'single' (default), an array of strings for 'multiple'.",
  render: ({ props, bindings, emit }) => {
    const type = props.type ?? 'single';
    const items = props.items ?? [];
    const [boundValue, setBoundValue] = useBoundProp<ToggleValue>(
      props.value ?? undefined,
      bindings?.value,
    );
    const first = items[0]?.value ?? '';
    const [localValue, setLocalValue] = useState<ToggleValue>(
      type === 'multiple' ? (first ? [first] : []) : first,
    );
    const isBound = !!bindings?.value;
    const value = isBound ? boundValue : localValue;
    const setValue = isBound ? setBoundValue : setLocalValue;

    if (type === 'multiple') {
      const selected = Array.isArray(value) ? value : [];
      return (
        <ToggleGroupPrimitive
          type="multiple"
          value={selected}
          onValueChange={(v) => {
            setValue(v);
            emit('change');
          }}
        >
          {items.map((item) => (
            <ToggleGroupItem key={item.value} value={item.value}>
              {item.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroupPrimitive>
      );
    }

    return (
      <ToggleGroupPrimitive
        type="single"
        value={typeof value === 'string' ? value : ''}
        onValueChange={(v) => {
          if (v) {
            setValue(v);
            emit('change');
          }
        }}
      >
        {items.map((item) => (
          <ToggleGroupItem key={item.value} value={item.value}>
            {item.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroupPrimitive>
    );
  },
});
