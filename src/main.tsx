import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cooper-hewitt/400.css'
import '@fontsource/cooper-hewitt/500.css'
import '@fontsource/cooper-hewitt/600.css'
import '@fontsource/cooper-hewitt/700.css'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import App from './App.tsx'
import { applySavedCustomFont } from './utils/customFonts'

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
