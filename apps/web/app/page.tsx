import { Hero } from "@/components/Hero";
import { FeedView } from "@/components/FeedView";
import { RightRail } from "@/components/RightRail";

export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <FeedView />
        <RightRail />
      </div>
    </>
  );
}
