import { useQuery } from "@tanstack/react-query";
import { useAppContext } from "@/context/AppContext.tsx";
import { type TrafficDataTableColumns } from "@/components/custom";

/**
 * Hook to retrieve Traffic Analytics data.
 *
 */
const useTrafficAnalyticsData = () => {
    const { httpClient } = useAppContext();

    const trafficDataQuery = useQuery({
        queryKey: ["analytics", "traffic"],
        queryFn: () => httpClient.get("distribution/referers"),
        staleTime: 1000 * 60 * 5, // 5 minutes
        select: (response): { tableData: TrafficDataTableColumns[] } => response.data,
    });

    return {
        trafficDataQuery: trafficDataQuery,
    };
};

export { useTrafficAnalyticsData };