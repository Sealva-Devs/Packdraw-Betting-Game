import { Suspense } from "react";
import PackDrawingPage from "@/components/packs/PackDrawingPage";
import PackDetailSkeleton from "@/components/packs/PackDetailSkeleton";
import { getPackDetails, getPacks } from "@/lib/api/packs";
import { type PackDetails as APIPackDetails } from "@/lib/api/packs";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    packs?: string;
  }>;
}

// Mock function - replace with actual API call
async function fetchPackItems(packId: string) {
  await new Promise((resolve) => setTimeout(resolve, 0));


}

export default async function PackDrawing({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { packs: packsParam } = await searchParams;
  
  // Parse selected packs from URL
  const selectedPacks = packsParam 
    ? packsParam.split(",").map(packId => packId.trim()).filter(Boolean)
    : [];
  
  try {
    // Fetch main pack details using API
    const packDetails = await getPackDetails(id);
    
    // Fetch all packs for the modal
    const allPacksResponse = await getPacks();
    
    // Fetch items for the main pack (using mock for now, replace with API when available)
    const packItems = await fetchPackItems(id);
    

    return (
      <Suspense fallback={<PackDetailSkeleton />}>
        <PackDrawingPage 
          initialPack={packDetails}
          packId={id}
        />
      </Suspense>
    );
  } catch (error) {
    console.error("Error fetching pack data:", error);
    // Return a fallback pack if API fails
    const fallbackPack = {
      id: id,
      name: "Pack",
      price: "$0.00",
      itemCount: 0,
      openPrice: "0",
      image: "/assets/images/pack1.webp",
    };
    
    return (
      <Suspense fallback={<PackDetailSkeleton />}>
        <PackDrawingPage 
          initialPack={fallbackPack as APIPackDetails} 
          packId={id}
        />
      </Suspense>
    );
  }
}
