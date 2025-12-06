import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { registerServiceWorker } from "./lib/serviceWorkerRegister";

const applyTheme = (t: string | null) => {
	try {
		const root = document.documentElement;
		const theme = t || 'pink';
		root.setAttribute('data-herday-theme', theme);
		// keep CSS variables in sync if needed — index.css already maps most tokens
	} catch (e) {
		// ignore
	}
};

try {
	const profileRaw = localStorage.getItem('herday_profile');
	const profile = profileRaw ? JSON.parse(profileRaw) : null;
	applyTheme(profile?.theme || 'pink');
} catch (e) {
	applyTheme('pink');
}

// Register service worker for PWA functionality
registerServiceWorker().catch(err => 
	console.warn('PWA registration failed:', err)
);

createRoot(document.getElementById("root")!).render(<App />);
