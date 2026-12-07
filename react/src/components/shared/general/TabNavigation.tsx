import { type Dispatch, Fragment, type SetStateAction } from "react";
import { FlexContainer } from "@/components/shared/general/FlexContainer";
import { cn } from "cn";
import { Button } from "@/components/shared/forms/Button";

type TabNavigationProps = {
    id?: string,
    tabs: { title: string, component?: React.ReactElement }[],
    separator?: boolean,
    activeTab: number,
    onTabClick: Dispatch<SetStateAction<number>> | ((index: number) => void),
}

const TabNavigation = ({ tabs, activeTab, onTabClick, separator = false, id = "tab-navigation" }: TabNavigationProps) => {
    return (
        <FlexContainer id={id} direction={"row"} className={"w-auto leading-none text-md gap-2!"}>
            {tabs.map((tab, index) => (
                <Fragment key={`tab-${index}`}>
                    <Button
                        variant={"link"}
                        onClick={() => onTabClick(index)}
                        className={cn(
                            "no-underline hover:underline hover:text-black",
                            activeTab === index ? "font-semibold" : "opacity-45"
                        )}
                    >
                        {tab.title}
                    </Button>
                    {separator && (index !== tabs.length - 1) && (<span>|</span>)}
                </Fragment>
            ))}
        </FlexContainer>
    );
};

export { TabNavigation };