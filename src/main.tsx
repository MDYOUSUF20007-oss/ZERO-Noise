import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cooper-hewitt/latin.css'
import '@fontsource/cooper-hewitt/latin-italic.css'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import App from './App.tsx'
import { applySavedCustomFont } from './utils/customFonts'

try {
  const savedFontSize = localStorage.getItem('zero_font_size_px_v1');
  if (savedFontSize) {
    const parsed = Number(savedFontSize);
    if (!Number.isNaN(parsed) && parsed >= 20 && parsed <= 36) {
      document.documentElement.style.setProperty('--zero-font-scale', String(parsed / 20));
    } else {
      document.documentElement.style.setProperty('--zero-font-scale', '1.2');
    }
  } else {
    document.documentElement.style.setProperty('--zero-font-scale', '1.2');
  }
} catch {
  // ignore
}

try {
  const migrated = localStorage.getItem('zero_classic_default_migrated_v1') === '1';
  const savedStyle = localStorage.getItem('zero_interface_style_v1');
  // Normalise legacy 'liquid_glass' → 'fluent_glass' on first read
  const resolvedStyle = savedStyle === 'liquid_glass' ? 'fluent_glass' : savedStyle;
  document.documentElement.setAttribute(
    'data-zero-style',
    migrated && (resolvedStyle === 'bespoke' || resolvedStyle === 'fluent_glass')
      ? resolvedStyle
      : 'classic'
  );
} catch {
  document.documentElement.setAttribute('data-zero-style', 'classic');
}

applySavedCustomFont();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
