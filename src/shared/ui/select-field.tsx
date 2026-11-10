"use client";

import { ActionList, ActionListItem, Dropdown, DropdownOverlay, SelectInput } from "@razorpay/blade/components";

/** One single-choice select (Blade Dropdown + SelectInput + list), for forms and filters. */
export function SelectField({
  label,
  value,
  items,
  onChange,
  isDisabled,
  helpText,
}: {
  label: string;
  value: string;
  items: readonly { value: string; title: string }[];
  onChange: (value: string) => void;
  isDisabled?: boolean;
  helpText?: string;
}) {
  return (
    <Dropdown selectionType="single">
      <SelectInput label={label} value={value} isDisabled={isDisabled} helpText={helpText} onChange={({ values }) => values[0] !== undefined && onChange(values[0])} />
      <DropdownOverlay>
        <ActionList>
          {items.map((i) => (
            <ActionListItem key={i.value} title={i.title} value={i.value} />
          ))}
        </ActionList>
      </DropdownOverlay>
    </Dropdown>
  );
}
