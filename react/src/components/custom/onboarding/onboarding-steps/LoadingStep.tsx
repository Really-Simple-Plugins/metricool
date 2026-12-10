import { useAppContext } from "@/context/AppContext.tsx";
import { DialogHeader, DialogTitle, FlexContainer } from "@/components/shared";
import { __ } from "@wordpress/i18n";

const LoadingStep = () => {
    const { pluginData } = useAppContext();
    return (
        <FlexContainer id={"onboarding-modal-loading-step"} direction={"column"} className={"justify-center items-center"}>
            <DialogHeader className={"gap-8! justify-center items-center"}>
                <img src={`${pluginData.assets_url}img/onboarding-loading.svg`} alt={__("Metricool logo with cog icon", "metricool")}/>
                <DialogTitle className={"font-bold font-nunito m-0 text-2xl loading-ellipses"}>
                    {__("Creating Awesomeness", "metricool")}
                </DialogTitle>
            </DialogHeader>
            <div className={"text-base text-center"}>
                {__("We’re setting up your Metricool account.", "metricool")}
            </div>
        </FlexContainer>
    );
}

export { LoadingStep };