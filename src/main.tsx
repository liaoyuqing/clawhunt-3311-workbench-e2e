import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/tokens.css';
import './styles/app.css';
import { startMockApi } from './mocks/browser';
import { applyTheme, readInitialTheme } from './state/theme';

applyTheme(readInitialTheme());
document.documentElement.lang = window.localStorage.getItem('wb.locale') === 'en' ? 'en' : 'zh-CN';

async function bootstrap(): Promise<void> {
  await startMockApi();
  const container = document.getElementById('root');
  if (!container) throw new Error('root container missing');
  createRoot(container).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  );
}

void bootstrap();
