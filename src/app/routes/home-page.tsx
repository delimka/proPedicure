import { lazy } from "react";
import { DeferredSection } from "@/components/layout/deferred-section";
import { useSeo } from "@/hooks/use-seo";
import { HeroSection } from "@/features/home/hero-section";
import { useFaqItems } from "@/features/services/service-content";
import { faqJsonLd } from "@/lib/seo-head";

const ServicesSection = lazy(() =>
  import("@/features/home/services-section").then((m) => ({ default: m.ServicesSection })),
);
const AboutSection = lazy(() =>
  import("@/features/home/about-section").then((m) => ({ default: m.AboutSection })),
);
const StepsScene = lazy(() =>
  import("@/features/home/steps-scene").then((m) => ({ default: m.StepsScene })),
);
const ProcessSection = lazy(() =>
  import("@/features/home/process-section").then((m) => ({ default: m.ProcessSection })),
);
const ManicureSection = lazy(() =>
  import("@/features/home/manicure-section").then((m) => ({ default: m.ManicureSection })),
);
const PriceListSection = lazy(() =>
  import("@/features/services/price-list-section").then((m) => ({ default: m.PriceListSection })),
);
const GalleryPreview = lazy(() =>
  import("@/features/home/gallery-preview").then((m) => ({ default: m.GalleryPreview })),
);
const FaqSection = lazy(() =>
  import("@/features/home/faq-section").then((m) => ({ default: m.FaqSection })),
);
const ContactSection = lazy(() =>
  import("@/features/home/contact-section").then((m) => ({ default: m.ContactSection })),
);

export default function HomePage() {
  useSeo({ jsonLd: [faqJsonLd(useFaqItems("faq.items"))] });
  return (
    <>
      <HeroSection />
      <DeferredSection id="services" minHeight="56rem">
        <ServicesSection />
      </DeferredSection>
      <DeferredSection id="about" minHeight="44rem">
        <AboutSection />
      </DeferredSection>
      <DeferredSection minHeight="36rem">
        <StepsScene />
      </DeferredSection>
      <DeferredSection minHeight="36rem">
        <ProcessSection />
      </DeferredSection>
      <DeferredSection minHeight="30rem">
        <ManicureSection />
      </DeferredSection>
      <DeferredSection id="prices" minHeight="64rem">
        <PriceListSection />
      </DeferredSection>
      <DeferredSection minHeight="40rem">
        <GalleryPreview />
      </DeferredSection>
      <DeferredSection id="faq" minHeight="40rem">
        <FaqSection />
      </DeferredSection>
      <DeferredSection id="contact" minHeight="60rem">
        <ContactSection />
      </DeferredSection>
    </>
  );
}
