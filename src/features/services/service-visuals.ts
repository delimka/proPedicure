import { Droplets, Footprints, HeartPulse, Scissors, Sparkles, Waves } from "lucide-react";
import heelCare from "@/assets/photos/heel-care.webp";
import heroPedicure from "@/assets/photos/hero-pedicure.webp";
import medicalPedicure from "@/assets/photos/medical-pedicure.webp";
import sagePedicure from "@/assets/photos/pedicure-sage.webp";
import type { ServicePageKey } from "./service-pages";

export const SERVICE_VISUALS: Record<
  ServicePageKey,
  { image: string; focus: string; icon: typeof Sparkles }
> = {
  classic: { image: sagePedicure, focus: "50% 62%", icon: Sparkles },
  medical: { image: medicalPedicure, focus: "50% 50%", icon: Footprints },
  diabetic: { image: heelCare, focus: "50% 50%", icon: HeartPulse },
  ingrown: { image: heroPedicure, focus: "50% 55%", icon: Scissors },
  fungal: { image: medicalPedicure, focus: "50% 35%", icon: Droplets },
  callus: { image: heelCare, focus: "50% 70%", icon: Waves },
};
