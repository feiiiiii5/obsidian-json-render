import type { Spec } from '@json-render/core';
import { isValidElement, type ReactNode } from 'react';
import { expect, test } from 'vitest';
import { renderSpec } from './render-spec';
import { ToggleGroupSatori } from '../catalog/components/toggle-group.satori';

const widths = (node: ReactNode): number[] => {
  if (Array.isArray(node)) return node.flatMap(widths);
  if (!isValidElement<{ style?: { width?: unknown }; children?: ReactNode }>(node)) return [];
  const own = typeof node.props.style?.width === 'number' ? [node.props.style.width] : [];
  return [...own, ...widths(node.props.children)];
};

const heatmapIn = (parents: { type: string; props: Record<string, unknown> }[]): Spec => {
  const elements: Spec['elements'] = {
    heatmap: {
      type: 'Heatmap',
      props: { data: [{ date: '2026-01-01', value: 1 }], start: '2025-01-01', end: '2026-01-01' },
      children: [],
    },
  };
  let child = 'heatmap';
  parents.forEach((parent, i) => {
    elements[`p${i}`] = { ...parent, children: [child] };
    child = `p${i}`;
  });
  return { root: child, elements };
};

test('fits a heatmap into its Grid column', () => {
  const tree = renderSpec(heatmapIn([{ type: 'Grid', props: { columns: 2, gap: 'md' } }]), {}, 688);
  expect(Math.max(...widths(tree))).toBeLessThanOrEqual((688 - 12) / 2);
});

test('fits a heatmap into the content of a Card', () => {
  const tree = renderSpec(heatmapIn([{ type: 'Card', props: { title: 'Habits' } }]), {}, 688);
  expect(Math.max(...widths(tree))).toBeLessThanOrEqual(688 - 50);
});

test.each([
  [['x,y'], ['Comma']],
  [
    ['x', 'y'],
    ['X', 'Y'],
  ],
  [[''], ['Empty']],
  [[], []],
])('renders exact multiple ToggleGroup values %j in the preview', (value, pressed) => {
  const tree = ToggleGroupSatori(
    {
      type: 'multiple',
      value,
      items: [
        { label: 'Comma', value: 'x,y' },
        { label: 'X', value: 'x' },
        { label: 'Y', value: 'y' },
        { label: 'Empty', value: '' },
      ],
    },
    [],
    { bindings: { value: '/value' }, width: 500, rootWidth: 500 },
  );
  expect(isValidElement<{ children: ReactNode[] }>(tree)).toBe(true);
  if (!isValidElement<{ children: ReactNode[] }>(tree)) return;
  const selected = tree.props.children.flatMap((child) =>
    isValidElement<{ tw: string; children: string }>(child) && child.props.tw.includes('bg-accent ')
      ? [child.props.children]
      : [],
  );
  expect(selected).toEqual(pressed);
});
