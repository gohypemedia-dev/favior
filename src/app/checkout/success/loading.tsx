import Navbar from "@/components/Navbar";
import ConfirmationSkeleton from "./confirmation-skeleton";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fafafa]">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 pb-[72px] pt-14">
        <ConfirmationSkeleton />
      </main>
    </div>
  );
}
