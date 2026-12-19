import { lazy } from "react";
import { DeferredSection } from "@/components/layout/deferred-section";
import { useSeo } from "@/hooks/use-seo";
import { HeroSection } from "@/features/home/hero-section";
import { StepsScene } from "@/features/home/steps-scene";
import { useFaqItems } from "@/features/services/service-content";
import { faqJsonLd } from "@/lib/seo-head";

const ServicesSection = lazy(() =>
  import("@/features/home/services-section").then((m) => ({ default: m.ServicesSection })),
);
const AboutSection = lazy(() =>
  import("@/features/home/about-section").then((m) => ({ default: m.AboutSection })),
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
      <DeferredSection>
        <ServicesSection />
      </DeferredSection>
      <DeferredSection>
        <AboutSection />
      </DeferredSection>
      <StepsScene />
      <DeferredSection>
        <ProcessSection />
      </DeferredSection>
      <DeferredSection>
        <ManicureSection />
      </DeferredSection>
      <DeferredSection>
        <PriceListSection />
      </DeferredSection>
      <DeferredSection>
        <GalleryPreview />
      </DeferredSection>
      <DeferredSection>
        <FaqSection />
      </DeferredSection>
      <DeferredSection>
        <ContactSection />
      </DeferredSection>
    </>
  );
}
