import { type Preview, text, options } from '../preview';
import type { ToggleGroup } from './toggle-group';

export const ToggleGroupSatori: Preview<typeof ToggleGroup.definition> = (
  props,
  _children,
  { bindings },
) => {
  const items = options(props.items);
  const first = items[0]?.value ?? '';
  const value = bindings.value ? props.value : first;
  const selected =
    props.type === 'multiple'
      ? bindings.value
        ? Array.isArray(value)
          ? value.filter((entry): entry is string => typeof entry === 'string')
          : []
        : first
          ? [first]
          : []
      : [text(value)];
  return (
    <div tw="flex self-start items-center rounded-md">
      {items.map((item, i) => (
        <div
          key={item.value}
          tw={`flex items-center justify-center h-9 px-3 text-sm font-medium ${i === 0 ? 'rounded-l-md' : ''} ${i === items.length - 1 ? 'rounded-r-md' : ''} ${selected.includes(item.value) ? 'bg-accent text-accent-foreground' : ''}`}
        >
          {item.label}
        </div>
      ))}
    </div>
  );
};
