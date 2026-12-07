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

/**
 * The ConnectedAccounts block used in {@link DashboardLayout}.
 *
 * Retrieves all data from {@link useConnectedAccountsData}.
 *
 * Maps over this array to render a {@link AccountTile} for each of the selected
 * networks.
 *
 * Displays everything in a {@link Block} with a fixed height (14.5rem)
 */
const ConnectedAccounts = () => {
    const { dynamicPluginUrl, pluginData } = useAppContext();

    const {
        connectedAccountsQuery: {
            data: connectedAccountsData,
            isLoading,
            error,
            refetch,
            errorUpdateCount
        }
    } = useConnectedAccountsData({ useLimitedDashboardList: true });

    return (
        <Block id={"connected-accounts"} className={"xl:min-h-58 xl:max-h-58"}>
            <BlockHeader id={"connected-accounts-header"} title={__("Connected Accounts", "metricool")}/>
            <FlexContainer direction={"column"} className={"w-full h-full justify-between"}>
                {(!connectedAccountsData || isEmptyArray(connectedAccountsData)) ? (
                    <EmptyDataState
                        id={"connected-accounts-empty-data-state"}
                        error={error}
                        isLoading={isLoading}
                        errorUpdateCount={errorUpdateCount}
                        refetch={refetch}
                        supportTicketLink={pluginData.links.new_support_ticket}
                        emptyStateTitle={__("No Connected Accounts", "metricool")}
                        emptyStateDescription={__("There appear to be no Connected Accounts available.", "metricool")}
                    />
                ) : (
                    <div className={"grid grid-cols-1 xl:grid-cols-2 gap-2"}>
                        {connectedAccountsData.map((account) => (
                            <AccountTile {...account} link={dynamicPluginUrl.withPath(account.metricoolWebsitePath)}/>
                        ))}
                    </div>
                )}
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
    );
};

export { ConnectedAccounts };