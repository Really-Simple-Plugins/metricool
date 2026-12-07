import {
    Alert,
    Button,
    DialogHeader,
    DialogTitle,
    EmptyDataState,
    FieldWrapper,
    FlexContainer,
    Icon,
    Select,
    SelectOption,
} from "@/components/shared";
import { __, sprintf } from "@wordpress/i18n";
import { useAppContext } from "@/context/AppContext.tsx";
import { cn } from "cn";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import OnboardingSchema from "@/support/form-schemas/OnboardingSchema.ts";
import DOMPurify from "dompurify";
import { useAuthenticationData } from "@/hooks/useAuthenticationData";
import { queryClient } from "@/main.tsx";
import { useConnectedBrandsData } from "@/hooks/useConnectedBrandsData.tsx";

type ConnectBrandStepProps = {
    resetSignInSteps?: () => void,
}

const ConnectBrandStep = ({ resetSignInSteps }: ConnectBrandStepProps) => {
    const { pluginData } = useAppContext();

    const {
        handleSubmit,
        formState: { dirtyFields },
        control,
    } = useForm<z.infer<typeof OnboardingSchema.shape.brand>>({
        resolver: zodResolver(OnboardingSchema.shape.brand),
        defaultValues: {
            id: "",
        },
    });

    const {
        connectedBrandsQuery: {
            data: connectedBrands,
            isLoading,
            errorUpdateCount,
            error,
            refetch,
        }
    } = useConnectedBrandsData();

    const {
        logoutMutation: { mutate: logoutUser },
        finishOnboardingMutation: { mutate: onSubmit, error: submitError },
    } = useAuthenticationData({
        ...(!resetSignInSteps && { reloadOnLogout: true })
    });

    const onCancel = () => {
        logoutUser();
        // For some reason adding clear() to the onSuccess for the logout mutation
        // reloads the page, so adding it here.
        queryClient.getQueryCache().clear();
        if (resetSignInSteps) {
            resetSignInSteps();
        }
    };

    return (
        <FlexContainer id={"connect-brand-step"} direction={"column"} className={"justify-center gap-6! items-center"}>
            <FlexContainer direction={"column"} className={"w-full gap-2!"}>
                <DialogHeader className={"justify-center items-center"}>
                    <img src={`${pluginData.assets_url}img/onboarding-connect-brand.svg`} alt={__("Link icon", "metricool")}/>
                    <DialogTitle className={"font-bold font-nunito m-0 text-2xl"}>
                        {__("Connect your brand", "metricool")}
                    </DialogTitle>
                </DialogHeader>
                <div className={"text-base text-center"}>
                    {__("Choose the brand that you want to connect to this website", "metricool")}
                </div>
                <Alert
                    id={"connect-brand-info-alert"}
                    variant={"info"}
                    className={"text-left"}
                >
                    <div
                        dangerouslySetInnerHTML={{
                            __html:
                                DOMPurify.sanitize(
                                    sprintf(
                                        /*translators: the first two variables are opening and closing anchor tags, the third is a translated string of 'Cancel' */
                                        __("Don’t see the brand you’re looking for? Switch accounts on %1$sMetricool.com%2$s and click '%3$s' to reconnect this website to your brand.", "metricool"),
                                        `<a href=${pluginData.links.base_url} target="_blank" class="underline font-semibold text-rsp-info-dark">`,
                                        `</a>`,
                                        __("Cancel", "metricool")
                                    ),
                                    { ADD_ATTR: ["target"] }
                                )
                        }}
                    />
                </Alert>
            </FlexContainer>
            {submitError && (
                <Alert id={"connect-brand-error-alert"} variant={"error"}>
                    <div
                        dangerouslySetInnerHTML={{
                            __html: DOMPurify.sanitize(submitError.message, { ADD_ATTR: ["target"] })
                        }}
                    />
                </Alert>
            )}
            <form onSubmit={handleSubmit((values) => onSubmit(values))} className={"flex flex-col items-center justify-center gap-6 w-full"}>
                {!connectedBrands ? (
                    <EmptyDataState
                        id={"connect-brand-step-empty-data-state"}
                        error={error}
                        isLoading={isLoading}
                        errorUpdateCount={errorUpdateCount}
                        refetch={refetch}
                        supportTicketLink={pluginData.links.new_support_ticket}
                        emptyStateTitle={__("No connected brands", "metricool")}
                        emptyStateDescription={__("There appears to be no connected brands available.", "metricool")}
                    />
                ) : (
                    <FieldWrapper
                        id={"brand-field"}
                        label={__("Choose your brand", "metricool")}
                        control={control}
                        name={"id"}
                        uniqueIdSuffix={"connected-brand"}
                        render={(props) => (
                            <Select
                                {...props}
                                onValueChange={props.onChange}
                                className={"border-neutral-200 font-semibold text-black!"}
                                placeholder={__("Select a brand", "metricool")}
                            >
                                {connectedBrands.map((brand) => (
                                    <SelectOption
                                        value={brand.id}
                                        className={cn("font-semibold hover:bg-primary-light/50 focus:bg-primary-light/50")}
                                    >
                                        {brand.label ?? __("Empty Brand", "metricool")}
                                    </SelectOption>
                                ))}
                            </Select>
                        )}
                    />
                )}
                <FlexContainer direction={"row"}>
                    <Button
                        variant={"black-ghost"}
                        className={"border-0"}
                        onClick={onCancel}
                    >
                        {__("Cancel", "metricool")}
                    </Button>
                    <Button
                        variant={"black"}
                        type={"submit"}
                        disabled={!dirtyFields.id}
                    >
                        <FlexContainer direction={"row"} className={"gap-2! items-center"}>
                            {__("Finish", "metricool")}
                            <Icon icon={"arrow-right"}/>
                        </FlexContainer>
                    </Button>
                </FlexContainer>
            </form>
        </FlexContainer>
    );
};

export { ConnectBrandStep };