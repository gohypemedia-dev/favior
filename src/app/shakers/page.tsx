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
  title: "Stainless Steel Shakers — Favior",
  description: "Double-wall insulated stainless steel shaker bottles and thermal flasks.",
};

export default async function ShakersPage() {
  const products = await loadCatalogProducts();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <AnnouncementBar />
      <Navbar />
      <div className="pt-14 sm:pt-16 flex-1 flex flex-col">
        <CollectionPage
          initialCollection={collectionsRegistry.shakers}
          initialCategory="shakers"
          products={products}
        />
      </div>
      <FaqSection />
      <SiteFooter />
    </div>
  );
}
