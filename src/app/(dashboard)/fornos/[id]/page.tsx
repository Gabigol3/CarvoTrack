import { FurnaceDetailClient } from "@/components/furnaces/furnace-detail-client";

export default function FurnaceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <FurnaceDetailClient params={params} />;
}
