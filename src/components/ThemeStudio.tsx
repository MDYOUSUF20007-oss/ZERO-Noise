import React from 'react';
import type { ThemeConfig } from '../types';
import { AMOLED_ACCENTS, useInterfaceStyle } from '../context/interfaceStyleStore';
import { JitterSwatchFan } from './JitterElements';

export interface ThemeStudioProps {
  themeConfig?: ThemeConfig;
  onChange?: (next: ThemeConfig) => void;
}

export const ThemeStudio: React.FC<ThemeStudioProps> = ({ themeConfig, onChange }) => {
  const { accent, setAccent } = useInterfaceStyle();

  if (!onChange || !themeConfig) {
    return null;
  }

  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <JitterSwatchFan
        swatches={AMOLED_ACCENTS.map((item) => ({
          id: item.id,
          color: item.color,
          label: item.name,
        }))}
        selectedId={accent}
        onSelect={(id) => {
          setAccent(id as typeof accent);
        }}
        size="sm"
      />
    </div>
  );
};

export default ThemeStudio;
