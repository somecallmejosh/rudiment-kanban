"use client";

import { RudiButton, RudiIcon, RudiIconButton, RudiInput } from "rudiment-ui";

export type ListRow = { key: string; id?: string; value: string };

type Props = {
  legend: string;
  itemLabel: (index: number) => string;
  addLabel: string;
  rows: ListRow[];
  onChange: (rows: ListRow[]) => void;
  placeholders?: string[];
  showErrors: boolean;
};

let counter = 0;
export const newRow = (value = "", id?: string): ListRow => ({ key: `row-${++counter}`, id, value });

/**
 * Subtask / column rows (#5 in docs/custom-ui.md). Each RudiInput keeps a real label for
 * screen readers, visually hidden to match the design, with a remove button beside it.
 */
export function EditableList({ legend, itemLabel, addLabel, rows, onChange, placeholders = [], showErrors }: Props) {
  const update = (key: string, value: string) =>
    onChange(rows.map((r) => (r.key === key ? { ...r, value } : r)));
  const remove = (key: string) => onChange(rows.filter((r) => r.key !== key));

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="kb-field-label mb-2">{legend}</legend>
      {rows.map((row, i) => (
        <div key={row.key} className="flex items-start gap-4">
          <RudiInput
            className="kb-sr-label flex-1"
            label={itemLabel(i)}
            value={row.value}
            onChange={(v) => update(row.key, v)}
            placeholder={placeholders[i % Math.max(placeholders.length, 1)]}
            errorMessage={showErrors && !row.value.trim() ? "Can't be empty" : undefined}
          />
          <RudiIconButton
            aria-label={`Remove ${itemLabel(i).toLowerCase()}`}
            variant="ghost"
            onPress={() => remove(row.key)}
          >
            <RudiIcon icon="lucide:x" />
          </RudiIconButton>
        </div>
      ))}
      <RudiButton variant="secondary" onPress={() => onChange([...rows, newRow()])}>
        {addLabel}
      </RudiButton>
    </fieldset>
  );
}
