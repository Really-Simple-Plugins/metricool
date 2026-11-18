import {
    type ChartConfig,
    DisabledSelectOption,
    EmptyDataState,
    FlexContainer,
    Icon,
    LineChart,
    Link,
    Select,
    SelectOption,
} from "@/components/shared";
import { __ } from "@wordpress/i18n";
import { useGlobalContext } from "@/context/GlobalContext.tsx";
import { useState } from "react";
import { cn, isEmptyArray } from "@/support/functions/utils";
import { useWebAnalyticsData } from "@/hooks/analytics/useWebAnalyticsData.tsx";
import { MetricTotals } from "@/components/custom/dashboard/analytics/MetricTotals.tsx";

export type PeriodFilterOption = {
    label: string,
    option: string,
    isUpsell: boolean,
    xAxisInterval: number,
}

export type AnalyticsChartConfig = Omit<ChartConfig, "color"> & {
    [x: string]: {
        color?: "primary" | "secondary" | "tertiary" | "light-green" | "primary-dark"
    }
}

export const periodFilterOptions: Record<string, PeriodFilterOption> = {
    lastWeek: {
        label: __("Last week", "metricool"),
        option: "lastweek",
        isUpsell: false,
        xAxisInterval: 0,
    },
    currentMonth: {
        label: __("Current month", "metricool"),
        option: "currentmonth",
        isUpsell: false,
        xAxisInterval: 0,
    },
    last30Days: {
        label: __("Last 30 days", "metricool"),
        option: "last30days",
        isUpsell: false,
        xAxisInterval: 2,
    },
    previousMonth: {
        label: __("Previous month", "metricool"),
        option: "previousmonth",
        isUpsell: false,
        xAxisInterval: 2,
    },
    last3Months: {
        label: __("Last 3 months", "metricool"),
        option: "last3months",
        isUpsell: false,
        xAxisInterval: 6,
    },
    last6Months: {
        label: __("Last 6 months", "metricool"),
        option: "last6months",
        isUpsell: true,
        xAxisInterval: 29,
    },
    last12Months: {
        label: __("Last 12 months", "metricool"),
        option: "last12months",
        isUpsell: true,
        xAxisInterval: 29,
    },
};

export const defaultPeriodFilter = periodFilterOptions.last30Days;

const getCurrentPeriodFilter = (defaultPeriodFilter: PeriodFilterOption, activePeriodFilterInContext: PeriodFilterOption | undefined): PeriodFilterOption => {
    if (activePeriodFilterInContext) {
        return activePeriodFilterInContext;
    }

    return defaultPeriodFilter;
};

const AnalyticsTab = () => {
    const { metricool, dispatch, dashboardSettings, metricoolDynamicUrl } = useGlobalContext();

    const [periodFilter, setPeriodFilter] = useState(getCurrentPeriodFilter(defaultPeriodFilter, dashboardSettings.activePeriodFilter));
    const [chartConfig, setChartConfig] = useState<AnalyticsChartConfig>({
        pageViews: {
            label: __("Page Views", "metricool"),
            color: "tertiary",
            hidden: false,
        },
        visits: {
            label: __("Visits", "metricool"),
            color: "light-green",
            hidden: false,
        },
        visitors: {
            label: __("Visitors", "metricool"),
            color: "primary",
            hidden: false,
        },
        posts: {
            label: __("Posts", "metricool"),
            color: "secondary",
            hidden: false,
        },
        comments: {
            label: __("Comments", "metricool"),
            color: "primary-dark",
            hidden: false,
        },
    });
    const lineChartXAxisDataKey = "label";
    const [xAxisInterval, setXAxisInterval] = useState(getCurrentPeriodFilter(defaultPeriodFilter, dashboardSettings.activePeriodFilter).xAxisInterval);

    const adjustXAxisInterval = (timelineDataLength: number) => {
        if (periodFilter === periodFilterOptions.currentMonth) {
            const maxPossibleDataPointsOnXAxis = 14;
            const isCurrentMonthTooLongForXAxis = (timelineDataLength >= maxPossibleDataPointsOnXAxis);
            let appropriateXAxisIntervalForCurrentMonth = periodFilterOptions.currentMonth.xAxisInterval;

            if (isCurrentMonthTooLongForXAxis) {
                appropriateXAxisIntervalForCurrentMonth = periodFilterOptions.previousMonth.xAxisInterval;
            }

            setXAxisInterval(appropriateXAxisIntervalForCurrentMonth);
        } else {
            setXAxisInterval(periodFilter.xAxisInterval);
        }
    };

    const toggleMetric = (dataKey: string) => {
        setChartConfig((prevState) => ({
            ...prevState,
            [dataKey]: { ...prevState[dataKey], hidden: !prevState[dataKey].hidden }
        }));
    };

    const {
        webAnalyticsDataQuery: {
            data: analyticsData,
            error,
            refetch,
            errorUpdateCount,
            isFetching,
        },
    } = useWebAnalyticsData({
        selectedAnalyticsPeriod: periodFilter.option,
    });

    return (
        <FlexContainer direction={"column"} className={"justify-between grow gap-0!"}>
            <FlexContainer direction={"column"} className={"relative rounded-md bg-gray-50 gap-2! p-2"}>
                <FlexContainer direction={"row"} className={"w-full min-h-14 justify-end gap-2!"}>
                    {analyticsData && (
                        <MetricTotals
                            metrics={analyticsData.totals}
                            chartConfig={chartConfig}
                            toggleMetric={toggleMetric}
                        />
                    )}
                </FlexContainer>
                <hr className={"-mx-2"}/>
                <FlexContainer direction={"column"} className={"min-h-72.5 max-h-72.5"}>
                    {(!analyticsData || isEmptyArray(analyticsData.timelineData)) ? (
                        <FlexContainer direction={"column"} className={"grow justify-center items-center"}>
                            <EmptyDataState
                                error={error}
                                isLoading={isFetching}
                                errorUpdateCount={errorUpdateCount}
                                refetch={refetch}
                                supportTicketLink={metricool.metricool_links.new_support_ticket}
                                emptyStateTitle={__("No Analytics data", "metricool")}
                                emptyStateDescription={__("There appears to be no Analytics data available for the selected time period.", "metricool")}
                            />
                        </FlexContainer>
                    ) : (
                        <LineChart
                            className={cn(isFetching && "opacity-45")}
                            chartConfig={chartConfig}
                            chartSettings={{
                                xAxisKey: lineChartXAxisDataKey,
                                xAxis: { interval: xAxisInterval },
                            }}
                            maxHeightClass={"max-h-72.5"}
                            chartData={analyticsData.timelineData}
                            linesSettings={{ type: "monotone" }}
                        />
                    )}
                </FlexContainer>
            </FlexContainer>
            <FlexContainer direction={"row"} className={"justify-between items-center"}>
                <FlexContainer direction={"row"} className={"flex-wrap gap-2!"}>
                    <Select
                        disabled={isFetching}
                        defaultValue={periodFilter.option}
                        icon={!metricool.account?.is_premium ? {
                            icon: "upsell",
                            className: "bg-upsell size-2.5 p-0.5 text-black rounded-full"
                        } : undefined}
                        inputSize={"sm"}
                        className={"border-neutral-200 font-semibold text-black! min-w-36 max-w-36 flex-row-reverse "}
                        onValueChange={(value) => {
                            const selectedPeriodFilter = Object.values(periodFilterOptions).find((option) => option.option === value);
                            setPeriodFilter((prevState) => selectedPeriodFilter ?? prevState);
                            dispatch({
                                dispatchType: "setDashboardSetting",
                                change: { dashboardSettings: { activePeriodFilter: selectedPeriodFilter } }
                            });
                            if (analyticsData) {
                                adjustXAxisInterval(analyticsData.timelineData.length);
                            }
                        }}
                        placeholder={periodFilter.label}
                    >
                        {Object.values(periodFilterOptions).map((filterOption) =>
                            filterOption.isUpsell && !metricool.account?.is_premium ? (
                                <DisabledSelectOption
                                    className={"bg-secondary-light hover:bg-upsell focus:bg-upsell"}
                                >
                                    <Link
                                        href={metricoolDynamicUrl.withPath("user-settings/plan")}
                                        className={"no-underline! font-semibold hover:text-black gap-2! items-center"}
                                    >
                                        <span className={"flex size-3.5 items-center justify-center"}>
                                            <Icon icon={"upsell"} className={"bg-upsell rounded-full text-black size-2.5 p-0.5"}/>
                                        </span>
                                        {filterOption.label}
                                    </Link>
                                </DisabledSelectOption>
                            ) : (
                                <SelectOption
                                    value={filterOption.option}
                                    className={cn("font-semibold hover:bg-primary-light/50 focus:bg-primary-light/50")}
                                >
                                    {filterOption.label}
                                </SelectOption>
                            )
                        )}
                    </Select>
                    <Link
                        variant={metricool.account?.is_premium ? "black-ghost" : "upsell"}
                        className={cn(
                            "gap-2! items-center",
                            {
                                "border-neutral-200": metricool.account?.is_premium,
                            }
                        )}
                        size={"sm"}
                        href={metricoolDynamicUrl.withPath("evolution/reports")}
                    >
                        <Icon icon={"file"}/>
                        {__("Report", "metricool")}
                    </Link>
                </FlexContainer>
                <Link
                    variant={"primary-gradient-ghost"}
                    href={metricoolDynamicUrl.withPath("evolution/web")}
                    className={"gap-2! items-center"}
                >
                    {__("View Analytics", "metricool")}
                    <Icon icon={"external-link"} className={"svg-gradient"}/>
                </Link>
            </FlexContainer>
        </FlexContainer>
    );
};

export { AnalyticsTab };