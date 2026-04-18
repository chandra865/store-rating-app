import React, { useState } from 'react';

interface Props {
  value: number | null;
  onChange?: (v: number) => void;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function StarRating({ value, onChange, readonly = false, size = 'md' }: Props) {
  const [hovered, setHovered] = useState<number | null>(null);

  const sizes = { sm: '0.9rem', md: '1.2rem', lg: '1.6rem' };
  const fontSize = sizes[size];

  const display = hovered ?? value ?? 0;

  return (
    <div className="stars" style={{ fontSize }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className="star"
          style={{
            color: star <= display ? 'var(--star-filled)' : 'var(--star-empty)',
            cursor: readonly ? 'default' : 'pointer',
            transition: 'color 0.15s, transform 0.1s',
            filter: star <= display ? 'drop-shadow(0 0 3px rgba(255,215,0,0.4))' : 'none',
          }}
          onClick={() => !readonly && onChange?.(star)}
          onMouseEnter={() => !readonly && setHovered(star)}
          onMouseLeave={() => !readonly && setHovered(null)}
        >
          ★
        </span>
      ))}
    </div>
  );
}
