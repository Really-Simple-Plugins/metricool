import { Block, BlockHeader, FlexContainer, ListItem, Link } from "@/components/shared";
import { __ } from "@wordpress/i18n";
import { useAppContext } from "@/context/AppContext.tsx";
import { cn } from "@/support/functions/utils.ts";

const SettingsMenu = () => {
    const { dynamicPluginUrl, pluginData } = useAppContext();

    return (
        <Block id={"settings-menu"} className={"md:sticky md:top-12"}>
            <BlockHeader id={"settings-menu-header"} title={__("Settings", "metricool")}/>
            <FlexContainer direction={"column"} className={"gap-3!"}>
                <Link route={"/settings/account"} className={"text-md text-black no-underline hover:underline [&.active]:text-primary [&.active]:focus:text-primary! [&.active]:font-semibold [&.active]:border-none max-w-fit"}>
                    {__("Account Settings", "metricool")}
                </Link>
                <Link route={"/settings/connections"} className={"text-md text-black no-underline hover:underline [&.active]:text-primary [&.active]:focus:text-primary! [&.active]:font-semibold [&.active]:border-none max-w-fit"}>
                    {__("Connections", "metricool")}
                </Link>
                <ListItem
                    id={"affiliation-program"}
                    className={"text-md text-black cursor-pointer hover:underline max-w-fit"}
                    link={dynamicPluginUrl.withPath("affiliation/general")}
                    iconProps={{
                        icon: "inline-external-link",
                        iconPosition: "right",
                    }}
                >
                    {__("Affiliation Program", "metricool")}
                </ListItem>
                <ListItem
                    id={"user-management"}
                    className={cn("text-md cursor-pointer hover:underline max-w-fit", !pluginData.account?.is_premium ? "text-upsell font-semibold focus:text-upsell!" : "text-black")}
                    link={dynamicPluginUrl.withPath("user-management/users")}
                    {...(!pluginData.account?.is_premium ? {
                        iconProps: {
                            icon: "upsell",
                            iconClass: "rounded-full bg-upsell size-2.5 p-0.5 text-black",
                            iconPosition: "right",
                        }
                    } : {
                        iconProps: {
                            icon: "inline-external-link",
                            iconPosition: "right",
                        }
                    })}
                >
                    {__("User Management", "metricool")}
                </ListItem>
                <ListItem
                    id={"my-tasks"}
                    className={cn("text-md cursor-pointer hover:underline max-w-fit", !pluginData.account?.is_premium ? "text-upsell font-semibold focus:text-upsell!" : "text-black")}
                    link={dynamicPluginUrl.withPath("my-tasks")}
                    {...(!pluginData.account?.is_premium ? {
                        iconProps: {
                            icon: "upsell",
                            iconClass: "rounded-full bg-upsell size-2.5 p-0.5 text-black",
                            iconPosition: "right",
                        }
                    } : {
                        iconProps: {
                            icon: "inline-external-link",
                            iconPosition: "right",
                        }
                    })}
                >
                    {__("My Tasks", "metricool")}
                </ListItem>
            </FlexContainer>
        </Block>
    );
};

export { SettingsMenu };