import { useParams } from "react-router-dom";
import { findServicePage } from "@/features/services/service-pages";
import { ServiceDetail } from "@/features/services/service-detail";
import NotFoundPage from "./not-found-page";

export default function ServicePageRoute() {
  const page = findServicePage(useParams().slug);
  if (!page) return <NotFoundPage />;
  return <ServiceDetail key={page.key} page={page} />;
}
