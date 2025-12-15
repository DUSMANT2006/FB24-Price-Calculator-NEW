import React from 'react';
import { IndianRupee, Percent } from 'lucide-react';

interface PriceInputProps {
  label: string;
  value: number | '';
  onChange: (val: number | '') => void;
  placeholder?: string;
  error?: boolean;
  helperText?: string;
  min?: number;
  max?: number;
  variant?: 'currency' | 'percentage';
}

export const PriceInput: React.FC<PriceInputProps> = ({ 
  label, 
  value, 
  onChange, 
  placeholder,
  error,
  helperText,
  min = 0,
  max,
  variant = 'currency'
}) => {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
          {variant === 'currency' ? <IndianRupee size={16} /> : <Percent size={16} />}
        </div>
        <input
          type="number"
          min={min}
          max={max}
          className={`
            block w-full pl-10 pr-3 py-2.5 
            border rounded-lg text-gray-900 bg-white 
            focus:ring-2 focus:ring-offset-0 focus:outline-none transition-all
            ${error 
              ? 'border-red-300 focus:border-red-500 focus:ring-red-100' 
              : 'border-gray-200 focus:border-indigo-500 focus:ring-indigo-50'
            }
          `}
          placeholder={placeholder}
          value={value}
          onChange={(e) => {
            const val = e.target.value;
            if (val === '') {
              onChange('');
            } else {
              const num = parseFloat(val);
              if (!isNaN(num)) onChange(num);
            }
          }}
        />
      </div>
      {helperText && (
        <p className={`text-xs ${error ? 'text-red-500' : 'text-gray-500'}`}>
          {helperText}
        </p>
      )}
    </div>
  );
};
