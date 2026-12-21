import {
    Block,
    BlockHeader,
    EmptyDataState,
    FlexContainer,
    Icon,
    Link,
} from "@/components/shared";
import { __ } from "@wordpress/i18n";
import { AccountTile } from "@/components/custom/general/AccountTile.tsx";
import { useAppContext } from "@/context/AppContext.tsx";
import { useConnectedAccountsData } from "@/hooks/useConnectedAccountsData.tsx";
import { isEmptyArray } from "@/support/functions/utils.ts";

const ConnectionsSettings = () => {
    const { dynamicPluginUrl, pluginData } = useAppContext();

    const {
        connectedAccountsQuery: {
            data: connectedAccountsData,
            isLoading,
            error,
            refetch,
            errorUpdateCount
        }
    } = useConnectedAccountsData();

    return (
        <div id={"connections-settings"} className={"flex flex-col min-w-full md:min-w-[50%]"}>
            <FlexContainer direction={"column"}>
                <Block id={"connections"} className={"justify-between min-h-58"}>
                    <BlockHeader
                        id={"connections-header"}
                        title={__("Connections", "metricool")}
                        description={__("The accounts that are connected to Metricool", "metricool")}
                    />
                    <FlexContainer direction={"column"}>
                        {(!connectedAccountsData || isEmptyArray(connectedAccountsData)) ? (
                            <EmptyDataState
                                id={"connections-settings-empty-data-state"}
                                error={error}
                                isLoading={isLoading}
                                errorUpdateCount={errorUpdateCount}
                                refetch={refetch}
                                supportTicketLink={pluginData.links.new_support_ticket}
                                emptyStateTitle={__("No Connections information", "metricool")}
                                emptyStateDescription={__("There appears to be no connections information available.", "metricool")}
                            />
                        ) : (
                            <div className={"grid grid-cols-1 xl:grid-cols-2 gap-2"}>
                                {connectedAccountsData.map((account) => (
                                    <AccountTile {...account} link={dynamicPluginUrl.withPath(account.metricoolWebsitePath)}/>
                                ))}
                            </div>
                        )}
                    </FlexContainer>
                    <FlexContainer direction={"row"} className={"justify-end"}>
                        <Link
                            variant={"primary-gradient-ghost"}
                            href={dynamicPluginUrl.withPath("evolution/settings/connections")}
                            className={"gap-2! items-center"}
                        >
                            {__("Connected Accounts", "metricool")}
                            <Icon icon={"external-link"} className={"svg-gradient"}/>
                        </Link>
                    </FlexContainer>
                </Block>
            </FlexContainer>
        </div>
    );
};

export { ConnectionsSettings };