import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import './styles/home.css'
import './styles/hero-fx.css'
import './styles/hiring.css'
import './styles/product.css'
import './styles/product-panel.css'

const root = document.getElementById("root")!;
// Built pages arrive already rendered (scripts/prerender.mjs): take over that markup. The dev server sends an
// empty root, which is rendered from scratch.
if (root.hasChildNodes()) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
