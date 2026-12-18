// Standalone entry: renders the spatial workspace exactly as /onboarding does on the dev server,
// with the same global stylesheets. Sample records are swapped out at build time (see vite.config.mjs).
import "@/styles.css";
import "@/components/onboarding-prototype/OnboardingPrototype.css";
import "@/components/onboarding-prototype/NexusScale.css";
import { createRoot } from "react-dom/client";
import SpatialApp from "@/components/spatial/SpatialApp";

createRoot(document.getElementById("app")!).render(<SpatialApp />);
