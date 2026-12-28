import { cva } from 'class-variance-authority';

/** The design's buttons: outlined over a picture, black on white. Each turns into the other's colours when it is reached. */
export const dineButton = cva(
  'type-caps focus-ring glide-quick inline-flex h-16 min-w-62 cursor-pointer items-center justify-center border px-8 pt-0.5 whitespace-nowrap transition-colors disabled:cursor-default',
  {
    variants: {
      tone: {
        light: 'hover:text-coal border-white text-white hover:bg-white',
        dark: 'border-coal bg-coal hover:text-coal text-white hover:bg-white',
      },
    },
    defaultVariants: { tone: 'light' },
  },
);
