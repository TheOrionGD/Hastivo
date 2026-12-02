import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {initAppLocalBridge} from './lib/localEndpointBridge';

initAppLocalBridge();

createRoot(document.getElementById('root')!).render(<App />);
