import type { ComponentProps, FC } from 'react';

type PictureProps = Omit<ComponentProps<'img'>, 'src'> & {
  /** The picture's path without its size: `home/hero-bg` stands for `home/hero-bg-desktop.jpg` and the rest. */
  name: string;
  alt: string;
  /** Loads at once: the page's first picture. */
  isFirst?: boolean;
};

const at = (name: string, size: string) => `/assets/${name}-${size}.jpg 1x, /assets/${name}-${size}@2x.jpg 2x`;

/** One picture, cut for each of the three layouts, and sharp on dense screens. */
const Picture: FC<PictureProps> = ({ name, isFirst = false, alt, ...props }) => (
  <picture className="contents">
    <source media="(width >= 70rem)" srcSet={at(name, 'desktop')} />
    <source media="(width >= 48rem)" srcSet={at(name, 'tablet')} />
    <img
      src={`/assets/${name}-mobile.jpg`}
      srcSet={at(name, 'mobile')}
      alt={alt}
      loading={isFirst ? 'eager' : 'lazy'}
      fetchPriority={isFirst ? 'high' : 'auto'}
      decoding="async"
      {...props}
    />
  </picture>
);

export default Picture;
