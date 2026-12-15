import { loadCatalogProducts } from "@/lib/server/catalog-products";
import type { Metadata } from "next";
import { connection } from "next/server";
import AnnouncementBar from "@/components/AnnouncementBar";
import { CollectionNavbar } from "@/components/Navbar";
import { CollectionPage } from "@/components/collection/CollectionPage";
import FaqSection from "@/components/FaqSection";
import SiteFooter from "@/components/SiteFooter";
import { getAvailableCollectionCategories, getCollectionBySlug } from "@/components/collection/collectionData";

interface PageProps {
  params: Promise<{ slug: string }>;
}



export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  return {
    title: `${collection.title} — Favior Atelier`,
    description: collection.description,
    openGraph: {
      title: `${collection.title} | Favior`,
      description: collection.description,
    },
  };
}

export default async function CollectionDetailPage({ params }: PageProps) {
  await connection();
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  const categoryKey = collection.categoryKey;

  const products = await loadCatalogProducts();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <AnnouncementBar />
      <CollectionNavbar collectionLinks={getAvailableCollectionCategories(products)} />
      <div className="pt-14 sm:pt-16 flex-1 flex flex-col">
        <CollectionPage
          initialCollection={collection}
          initialCategory={categoryKey}
          products={products}
        />
      </div>
      <FaqSection />
      <SiteFooter />
    </div>
  );
}
