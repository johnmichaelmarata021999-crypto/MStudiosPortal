import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { applyThemeToDocument, DEFAULT_THEME_ID, readThemeCache } from './utils/themes';

const initialThemeCache = readThemeCache();
applyThemeToDocument(initialThemeCache?.themeId || DEFAULT_THEME_ID);

createRoot(document.getElementById('root')!).render(<App />);
