import { Button, FieldWrapper, FlexContainer, Icon, Input, Switch } from "@/components/shared";
import { __, sprintf } from "@wordpress/i18n";
import { useForm } from "react-hook-form";
import DOMPurify from "dompurify";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppContext } from "@/context/AppContext.tsx";
import OnboardingSchema from "@/support/form-schemas/OnboardingSchema.ts";

const onboardingFormSchema = OnboardingSchema.omit({ brand: true });

type OnboardingFormProps = {
    onSubmit: (values: z.infer<typeof onboardingFormSchema>) => void,
    isSignUpPending: boolean,
    onSignInClick: () => void,
};

/**
 * The main form used in the {@link OnboardingLayout}.
 *
 * Gets passed the onSubmit mutation function from OnboardingLayout.
 *
 * Contains a {@link useForm} which implements the {@link OnboardingSchema}
 *
 */
const OnboardingForm = ({ onSubmit, isSignUpPending, onSignInClick }: OnboardingFormProps) => {
    const { pluginData } = useAppContext();
    const {
        handleSubmit,
        formState: { dirtyFields },
        control,
    } = useForm<z.infer<typeof onboardingFormSchema>>({
        resolver: zodResolver(onboardingFormSchema),
        defaultValues: {
            credentials: {
                email: "",
                password: "",
            },
            terms: false,
            marketing: false,
        },
    });

    return (
        <form id={"onboarding-form"} onSubmit={handleSubmit((values) => onSubmit(values))} className={"flex flex-col gap-7.5"}>
            <FlexContainer direction={"column"}>
                <FieldWrapper
                    id={"email-field"}
                    required
                    label={__("Email", "metricool")}
                    control={control}
                    name={"credentials.email"}
                    uniqueIdSuffix={"sign-up"}
                    render={(props) => (
                        <Input
                            {...props}
                            aria-required
                            placeholder={__("Enter your email", "metricool")}
                            className={"sm:max-w-5/6"}
                        />
                    )}
                />
                <FieldWrapper
                    id={"password-field"}
                    required
                    label={__("Password", "metricool")}
                    control={control}
                    name={"credentials.password"}
                    uniqueIdSuffix={"sign-up"}
                    render={(props) => (
                        <Input
                            {...props}
                            aria-required
                            placeholder={__("Write your password here", "metricool")}
                            className={"sm:max-w-5/6"}
                            type={"password"}
                        />
                    )}
                />
            </FlexContainer>
            <FlexContainer direction={"column"} className={"gap-1!"}>
                <Button
                    variant={"primary-gradient"}
                    type={"submit"}
                    disabled={(!(dirtyFields.credentials?.email && dirtyFields.credentials?.password) || isSignUpPending)}
                >
                    <FlexContainer direction={"row"} className={"gap-2! items-center"}>
                        {__("Create your free account", "metricool")}
                        <Icon icon={"arrow-right"}/>
                    </FlexContainer>
                </Button>
            </FlexContainer>
            <FlexContainer direction={"column"}>
                <FieldWrapper
                    id={"terms-field"}
                    control={control}
                    name={"terms"}
                    flexDirection={"row-reverse"}
                    className={"gap-3! justify-end sm:max-w-5/6"}
                    render={(props) => (
                        <Switch
                            {...props}
                            aria-required
                            checked={props.value}
                            onCheckedChange={props.onChange}
                        />
                    )}
                    label={(
                        // When links need to be displayed within translatable text, our only option is to use dangerouslySetInnerHTML.
                        // DOMPurify is used to sanitize, with a custom hook to remove any element containing an href not specified in pluginData.links
                        <span
                            className={"required-asterisk"}
                            dangerouslySetInnerHTML={{
                                __html:
                                    DOMPurify.sanitize(
                                        sprintf(
                                            /*translators: the two variables are opening and closing anchor tags */
                                            __("I have read and accept the %1$sLegal Terms%2$s by Metricool.", "metricool"),
                                            `<a href=${pluginData.links.legal_terms} target="_blank" class="underline text-rss-blue hover:text-rss-blue">`,
                                            `</a>`
                                        ),
                                        { ADD_ATTR: ["target"] }
                                    )
                            }}
                        />
                    )}
                />
                <FieldWrapper
                    id={"marketing-field"}
                    flexDirection={"row-reverse"}
                    className={"gap-3! justify-end sm:max-w-5/6"}
                    label={__("I wish to receive communications about news and/or promotions from Metricool Software.", "metricool")}
                    control={control}
                    name={"marketing"}
                    render={(props) => (
                        <Switch
                            {...props}
                            checked={props.value}
                            onCheckedChange={props.onChange}
                        />
                    )}
                />
            </FlexContainer>

            <hr className={"sm:max-w-5/6"}/>

            <FlexContainer direction={"row"} className={"items-center gap-2"}>
                <p className={"text-md text-black font-semibold"}>
                    {__("Already a Metricooler?", "metricool")}
                </p>

                <Button
                    variant={"link"}
                    className={"font-semibold text-rss-blue"}
                    onClick={onSignInClick}
                >
                    {__("Sign in here", "metricool")}
                </Button>
            </FlexContainer>
        </form>
    );
};

export { OnboardingForm };