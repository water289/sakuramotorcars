'use client';
import { useState } from 'react';
import { CarColor } from '@/lib/models-data';

interface ColorSelectorProps {
  colors: CarColor[];
}

export function ColorSelector({ colors }: ColorSelectorProps) {
  const [selected, setSelected] = useState(0);

  if (!colors || colors.length === 0) {
    return (
      <div>
        <p className="text-[#8A8FA0] text-xs tracking-[0.25em] uppercase">Exterior Colour</p>
        <p className="text-[#8A8FA0] text-sm mt-2">No colours available</p>
      </div>
    );
  }

  const activeColor = colors[selected];

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <p className="text-[#8A8FA0] text-xs tracking-[0.25em] uppercase">Exterior Colour</p>
        <span className="text-[#F0EEE9] text-sm">{activeColor.name}</span>
      </div>
      <div className="flex gap-3 flex-wrap">
        {colors.map((color, i) => (
          <button
            key={color.name}
            onClick={() => setSelected(i)}
            className={`color-swatch ${i === selected ? 'selected' : ''}`}
            style={{ backgroundColor: color.hex }}
            aria-label={`Select colour: ${color.name}`}
            title={color.name}
          />
        ))}
      </div>

      {/* Preview swatch */}
      <div className="mt-8 flex items-center gap-4">
        <div
          className="w-24 h-16 border border-white/10 transition-colors duration-500"
          style={{ backgroundColor: activeColor.hex }}
        />
        <div>
          <p className="text-[#F0EEE9] text-sm mb-1">{activeColor.name}</p>
          <p className="text-[#8A8FA0] text-xs">Selected exterior finish</p>
        </div>
      </div>
    </div>
  );
}
