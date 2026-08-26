import { FurnaceDetailClient } from "@/components/furnaces/furnace-detail-client";

// Return empty array for static export of dynamic routes
export function generateStaticParams() {
  return [{ id: "1" }];
}

export default function FurnaceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <FurnaceDetailClient params={params} />;
}
