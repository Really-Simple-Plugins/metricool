import { Link, FlexContainer, Header, HeaderTab, Icon } from "@/components/shared";
import { __ } from "@wordpress/i18n";
import { useAppContext } from "@/context/AppContext.tsx";

const AuthorizedLayout = ({ children }: React.ComponentProps<"div">) => {
    const { pluginData, dynamicPluginUrl } = useAppContext();
    return (
        <FlexContainer id={"authorized-layout"} direction={"column"} className={"h-full w-full min-[125rem]:items-center"}>
            <Header
                id={"authorized-layout-header"}
               
                className={"px-4"}
                tabs={[
                    (<HeaderTab route={"/"}>
                        {__("Dashboard", "metricool")}
                    </HeaderTab>),
                    (<HeaderTab route={"/settings"}>
                        {__("Settings", "metricool")}
                    </HeaderTab>),
                    <HeaderTab href={dynamicPluginUrl.withPath("planner/calendar")}>
                        {__("Planner", "metricool")}
                    </HeaderTab>,
                ]}
                actions={[
                    (<Link
                        variant={"black"}
                        href={pluginData.metricool_help_url}
                        className={"gap-2! items-center"}
                    >
                        <Icon icon={"faq"}/>
                        {__("Help Center", "metricool")}
                    </Link>),
                    (!pluginData.account?.is_premium && (
                        <Link
                            variant={"primary-gradient"}
                            href={dynamicPluginUrl.withPath("user-settings/plan")}
                            className={"gap-2! items-center"}
                        >
                            <Icon icon={"upsell"} className={"text-white"}/>
                            {__("View plans", "metricool")}
                        </Link>
                        )
                    )
                ]}
                logo={(
                    <div className={"flex min-w-17.5 min-h-17.5 items-center justify-center"}>
                        <img
                            src={`${pluginData.assets_url}img/mc-logo.svg`}
                            alt={__("Metricool logo", "metricool")}
                        />
                    </div>
                )}
            />
            {children}
        </FlexContainer>
    );
};

export default AuthorizedLayout;