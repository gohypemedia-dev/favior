import AnnouncementBar from "@/components/AnnouncementBar";
import Navbar from "@/components/Navbar";
import CollectionSkeleton from "@/components/collection/CollectionSkeleton";

export default function CollectionsLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AnnouncementBar />
      <Navbar />
      <div className="flex flex-1 flex-col pt-14 sm:pt-16"><CollectionSkeleton /></div>
    </div>
  );
}
