'use client';
import { useState } from 'react';
import { CarSpecs } from '@/lib/models-data';

interface SpecTableProps {
  specs: CarSpecs;
}

const specLabels: { key: keyof CarSpecs; label: string }[] = [
  { key: 'engine', label: 'Engine' },
  { key: 'power', label: 'Power Output' },
  { key: 'torque', label: 'Torque' },
  { key: 'acceleration', label: 'Acceleration' },
  { key: 'topSpeed', label: 'Top Speed' },
  { key: 'transmission', label: 'Transmission' },
  { key: 'drivetrain', label: 'Drivetrain' },
  { key: 'fuelType', label: 'Fuel Type' },
  { key: 'batteryCapacity', label: 'Battery Capacity' },
  { key: 'range', label: 'Range (WLTP)' },
  { key: 'chargingSpeed', label: 'Charging Speed' },
  { key: 'chargeTime10to80', label: 'Charge 10→80%' },
  { key: 'fuelConsumption', label: 'Fuel Consumption' },
  { key: 'co2', label: 'CO₂ Emissions' },
  { key: 'length', label: 'Length' },
  { key: 'width', label: 'Width' },
  { key: 'height', label: 'Height' },
  { key: 'wheelbase', label: 'Wheelbase' },
  { key: 'weight', label: 'Kerb Weight' },
  { key: 'bootSpace', label: 'Boot Space' },
];

export function SpecTable({ specs }: SpecTableProps) {
  const [expanded, setExpanded] = useState(false);
  const visibleSpecs = specLabels.filter((s) => specs[s.key]);
  const shown = expanded ? visibleSpecs : visibleSpecs.slice(0, 8);

  return (
    <div>
      <div className="border border-white/10 overflow-hidden">
        {shown.map((item, i) => (
          <div
            key={item.key}
            className={`spec-row flex justify-between items-center px-6 py-4 ${i % 2 === 0 ? '' : 'bg-[#1C1E26]/50'}`}
          >
            <span className="text-[#8A8FA0] text-sm tracking-wide">{item.label}</span>
            <span className="text-[#F0EEE9] text-sm font-medium text-right max-w-[60%]">
              {specs[item.key]}
            </span>
          </div>
        ))}
      </div>
      {visibleSpecs.length > 8 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-4 text-xs tracking-[0.25em] uppercase text-[#E8789A] hover:text-[#F2A5BF] transition-colors duration-300 flex items-center gap-2"
        >
          {expanded ? 'Show Less' : `Show All ${visibleSpecs.length} Specifications`}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            className={`transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}>
            <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
