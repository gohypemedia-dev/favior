import { loadCatalogProducts } from "@/lib/server/catalog-products";
import type { Metadata } from "next";
import { connection } from "next/server";
import AnnouncementBar from "@/components/AnnouncementBar";
import { CollectionNavbar } from "@/components/Navbar";
import { CollectionPage } from "@/components/collection/CollectionPage";
import FaqSection from "@/components/FaqSection";
import SiteFooter from "@/components/SiteFooter";
import { collectionsRegistry, getAvailableCollectionCategories } from "@/components/collection/collectionData";

export const metadata: Metadata = {
  title: "Collections — Favior Atelier",
  description: collectionsRegistry.all.description,
};

export default async function CollectionsIndexPage() {
  await connection();
  const products = await loadCatalogProducts();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <AnnouncementBar />
      <CollectionNavbar collectionLinks={getAvailableCollectionCategories(products)} />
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
