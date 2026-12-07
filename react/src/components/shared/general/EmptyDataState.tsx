import { FetchingErrorAlert } from "@/components/shared/user-feedback/FetchingErrorAlert";
import { FlexContainer } from "@/components/shared/general/FlexContainer";
import { Icon } from "@/components/shared/user-feedback/Icon";
import type { UseQueryResult } from "@tanstack/react-query";
import { Alert } from "@/components/shared/user-feedback/Alert";
import { __ } from "@wordpress/i18n";

type EmptyDataStateProps = Pick<UseQueryResult, "isLoading" | "error" | "errorUpdateCount" | "refetch"> & {
    id?: string,
    supportTicketLink: string,
} & ({
    customEmptyState?: React.ReactNode | React.ReactNode[],
    emptyStateTitle?: never,
    emptyStateDescription?: never,
} | {
    customEmptyState?: never,
    emptyStateTitle?: string,
    emptyStateDescription?: string | React.ReactNode | React.ReactNode[],
});

const EmptyDataState = ({
    id = "empty-data-state",
    isLoading,
    error,
    errorUpdateCount,
    refetch,
    supportTicketLink,
    emptyStateTitle,
    emptyStateDescription,
    customEmptyState,
}: EmptyDataStateProps) => {

    if (isLoading) {
        return (
            <FlexContainer id={id} direction={"row"} className={"justify-center items-center w-full grow"}>
                <Icon icon={"loading"} className={"size-5"}/>
            </FlexContainer>
        );
    }

    if (error) {
        return (
            <FetchingErrorAlert id={id} errorUpdateCount={errorUpdateCount} refetch={refetch} supportTicketLink={supportTicketLink}/>
        );
    }

    if (customEmptyState) {
        return (
            <>
                {customEmptyState}
            </>
        );
    }

    return (
        <FlexContainer id={id} direction={"row"} className={"justify-center items-end w-full grow"}>
            <Alert id={`${id}-alert`} variant={"warning"} title={emptyStateTitle ?? __("No data found", "metricool")}>
                {emptyStateDescription ?? __("There appears to be no data available", "metricool")}
            </Alert>
        </FlexContainer>
    );
};

export { EmptyDataState };