import type { FC } from 'react';

import * as SelectPrimitive from '@radix-ui/react-select';

import { useAppTranslation } from '@hooks/shared';

import { ThinArrow, ThinCheck } from '@assets/icons';

const HALVES = ['am', 'pm'] as const;
type HalfPickerProps = { value: 'am' | 'pm'; onChange: (half: 'am' | 'pm') => void };

/** AM or PM, in the design's own little menu. */
export const HalfPicker: FC<HalfPickerProps> = ({ value, onChange }) => {
  const { t } = useAppTranslation('dine');

  return (
    <SelectPrimitive.Root value={value} onValueChange={(half) => onChange(half === 'pm' ? 'pm' : 'am')}>
      <SelectPrimitive.Trigger
        aria-label={t('form.half')}
        className="type-field border-line hover:border-coal data-[state=open]:border-coal focus-visible:border-coal group flex h-10.75 w-24.25 cursor-pointer items-start justify-between border-b ps-4 pe-3.75 outline-none"
      >
        <SelectPrimitive.Value />
        <ThinArrow className="text-clay glide-quick mt-2.5 transition-transform group-data-[state=open]:rotate-180" />
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content position="popper" sideOffset={8} className="shadow-menu page-in z-50 w-26.5 bg-white py-2.5">
          <SelectPrimitive.Viewport>
            {HALVES.map((half) => (
              <SelectPrimitive.Item
                key={half}
                value={half}
                className="type-field data-[highlighted]:bg-mist relative flex h-11 cursor-pointer items-center ps-10.5 outline-none"
              >
                <SelectPrimitive.ItemIndicator className="text-clay absolute start-4">
                  <ThinCheck />
                </SelectPrimitive.ItemIndicator>
                <SelectPrimitive.ItemText>{t(`form.${half}`)}</SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
};
