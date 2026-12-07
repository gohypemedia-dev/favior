import { loadCatalogProducts } from "@/lib/server/catalog-products";
import type { Metadata } from "next";
import AnnouncementBar from "@/components/AnnouncementBar";
import Navbar from "@/components/Navbar";
import { CollectionPage } from "@/components/collection/CollectionPage";
import FaqSection from "@/components/FaqSection";
import SiteFooter from "@/components/SiteFooter";
import { collectionsRegistry } from "@/components/collection/collectionData";

export const dynamic = 'force-dynamic';


export const metadata: Metadata = {
  title: "Collections — Favior Atelier",
  description:
    "Explore our complete range of precision stainless steel shakers, heavy-duty wrist wraps, and curated fitness training essentials.",
};

export default async function CollectionsIndexPage() {
  const products = await loadCatalogProducts();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <AnnouncementBar />
      <Navbar />
      <div className="pt-14 sm:pt-16 flex-1 flex flex-col">
        <CollectionPage
          initialCollection={collectionsRegistry.all}
          initialCategory="all"
          products={products}
        />
      </div>
      <FaqSection />
      <SiteFooter />
    </div>
  );
}
