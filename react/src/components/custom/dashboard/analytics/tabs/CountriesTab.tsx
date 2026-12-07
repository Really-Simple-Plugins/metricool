import {
    type Column,
    DataTable,
    DataTableColumnHeader,
    EmptyDataState,
    FlexContainer,
    Icon,
    Link,
} from "@/components/shared";
import { GeoChart } from "@/components/custom";
import { useAppContext } from "@/context/AppContext.tsx";
import { __ } from "@wordpress/i18n";
import { useCountriesAnalyticsData } from "@/hooks/analytics/useCountriesAnalyticsData.tsx";
import { isEmptyArray } from "@/support/functions/utils.ts";

type CountriesDataTableColumns = { country: string, visitors: number, percentage: number };

const columns = [
    {
        accessorKey: "country",
        header: ({ column }: { column: Column<CountriesDataTableColumns> }) => (
            <DataTableColumnHeader column={column} title={__("Country", "metricool")}/>),
    },
    {
        accessorKey: "visitors",
        header: ({ column }: { column: Column<CountriesDataTableColumns> }) => (
            <DataTableColumnHeader column={column} title={__("Visitors", "metricool")}/>),
    },
    {
        accessorKey: "percentage",
        header: ({ column }: { column: Column<CountriesDataTableColumns> }) => (
            <DataTableColumnHeader column={column} title={__("Percent", "metricool")}/>),
    },
];

const CountriesTab = () => {
    const { dynamicPluginUrl, pluginData } = useAppContext();

    const {
        countriesDataQuery: {
            data: countryData,
            isLoading,
            error,
            refetch,
            errorUpdateCount
        }
    } = useCountriesAnalyticsData();

    const geochartOptions = {
        datalessRegionColor: "white",
        backgroundColor: "#A6CEE3",
        colorAxis: { colors: ["white", "#E6A735", "#E6A735", "#E6A735", "#E6A735", "#E6A735", "#E6A735", "#E6A735", "#E6A735"] },
        defaultColor: "white",
        legend: "none",
    };

    return (
        <FlexContainer id={"countries-tab"} direction={"column"} className={"justify-between grow gap-2!"}>
            {(!countryData || isEmptyArray(countryData.tableData)) ? (
                <EmptyDataState
                    id={"countries-tab-empty-data-state"}
                    error={error}
                    isLoading={isLoading}
                    errorUpdateCount={errorUpdateCount}
                    refetch={refetch}
                    supportTicketLink={pluginData.links.new_support_ticket}
                    emptyStateTitle={__("No Countries data", "metricool")}
                    emptyStateDescription={__("There appears to be no Countries data available.", "metricool")}
                />
            ) : (
                <FlexContainer direction={"column"} className={"gap-2! grow"}>
                    <FlexContainer direction={"column"} className={"rounded-md overflow-hidden"}>
                        <div className={"min-h-46.25"}>
                            <GeoChart
                                chartData={countryData.chartData}
                                chartOptions={geochartOptions}
                            />
                        </div>
                    </FlexContainer>
                    <DataTable
                        id={"countries-table"}
                        columns={columns}
                        data={countryData.tableData}
                        tableSettings={{
                            pageSize: 3,
                            roundedTopCornersTableHeader: true,
                        }}
                    />
                </FlexContainer>
            )}
            <FlexContainer direction={"row"} className={"w-full justify-end items-center"}>
                <Link
                    variant={"primary-gradient-ghost"}
                    href={dynamicPluginUrl.withPath("evolution/web")}
                    className={"gap-2! items-center"}
                >
                    {__("View Analytics", "metricool")}
                    <Icon icon={"external-link"} className={"svg-gradient"}/>
                </Link>
            </FlexContainer>
        </FlexContainer>
    );
};

export { CountriesTab, type CountriesDataTableColumns };