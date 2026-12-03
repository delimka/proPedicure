import { useDocumentTitle } from "@/hooks/use-document-title";
import { AboutSection } from "@/features/home/about-section";
import { ContactSection } from "@/features/home/contact-section";
import { GalleryPreview } from "@/features/home/gallery-preview";
import { HeroSection } from "@/features/home/hero-section";
import { ProcessSection } from "@/features/home/process-section";
import { ServicesSection } from "@/features/home/services-section";
import { PriceListSection } from "@/features/services/price-list-section";

export default function HomePage() {
  useDocumentTitle();
  return (
    <>
      <HeroSection />
      <ServicesSection />
      <AboutSection />
      <ProcessSection />
      <PriceListSection />
      <GalleryPreview />
      <ContactSection />
    </>
  );
}
