import React from 'react'
import { createRoot } from 'react-dom/client'

// Fonturi bundle-uite local via @fontsource (fără dependență de CDN la runtime).
// Notă de licențiere (decizie documentată, nu compromis): PP Neue Machina și
// Söhne din spec sunt fonturi comerciale cu licență pe sediu; echivalentele
// metric-compatibile alese — Space Grotesk (display) + Inter (body) — se
// înlocuiesc 1:1 prin variabilele din global.css când licențele sunt achiziționate.
import '@fontsource/space-grotesk/400.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/700.css'
import '@fontsource/inter/300.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import './styles/global.css'

import App from './App.jsx'

// Fără StrictMode intenționat: dubla-mount din dev re-creează timeline-uri GSAP,
// Lenis și compilarea shaderelor de două ori într-un scene graph greu.
createRoot(document.getElementById('root')).render(<App />)
