import { useQuery } from "@tanstack/react-query";
import { useAppContext } from "@/context/AppContext.tsx";
import { type CountriesDataTableColumns } from "@/components/custom";

/**
 * Hook to retrieve Countries Analytics data.
 *
 */
const useCountriesAnalyticsData = () => {
    const { httpClient } = useAppContext();

    const countriesDataQuery = useQuery({
        queryKey: ["analytics", "countries"],
        queryFn: () => httpClient.get("distribution/countries"),
        staleTime: 1000 * 60 * 5, // 5 minutes
        select: (response): { tableData: CountriesDataTableColumns[], chartData: string[][] } => {
            return response.data;
        },
    });

    return {
        countriesDataQuery: countriesDataQuery,
    };
};

export { useCountriesAnalyticsData };