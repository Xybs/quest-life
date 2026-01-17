import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (color: string) => void;
  presetColors?: string[];
}

const DEFAULT_PRESETS = [
  '#c68642', '#8b5a2b', '#d4a574', '#f5deb3', // Skin tones
  '#ef4444', '#f97316', '#eab308', '#22c55e', // Bright colors
  '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', // Cool colors
  '#1f2937', '#374151', '#6b7280', '#f3f4f6', // Grays
  '#111827', '#000000', '#ffffff', '#0ea5e9', // Basics
];

const ColorPicker: React.FC<ColorPickerProps> = ({
  label,
  value,
  onChange,
  presetColors = DEFAULT_PRESETS,
}) => {
  const [hexInput, setHexInput] = useState(value);

  const handleHexChange = (hex: string) => {
    setHexInput(hex);
    if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
      onChange(hex);
    }
  };

  const handlePresetClick = (color: string) => {
    setHexInput(color);
    onChange(color);
  };

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-start gap-3 h-10"
          >
            <div
              className="w-6 h-6 rounded border border-border"
              style={{ backgroundColor: value }}
            />
            <span className="font-mono text-sm">{value.toUpperCase()}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-3" align="start">
          <div className="space-y-3">
            {/* Color input */}
            <div className="flex gap-2">
              <input
                type="color"
                value={value}
                onChange={(e) => handlePresetClick(e.target.value)}
                className="w-10 h-10 rounded cursor-pointer border-0 p-0"
              />
              <Input
                value={hexInput}
                onChange={(e) => handleHexChange(e.target.value)}
                placeholder="#000000"
                className="font-mono"
              />
            </div>

            {/* Preset colors */}
            <div className="grid grid-cols-6 gap-1.5">
              {presetColors.map((color) => (
                <button
                  key={color}
                  className={cn(
                    'w-8 h-8 rounded border-2 transition-all hover:scale-110',
                    value === color ? 'border-primary ring-2 ring-primary/50' : 'border-transparent'
                  )}
                  style={{ backgroundColor: color }}
                  onClick={() => handlePresetClick(color)}
                />
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default ColorPicker;
