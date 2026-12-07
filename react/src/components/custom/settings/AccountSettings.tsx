import {
    Block,
    BlockHeader,
    EmptyDataState,
    FieldWrapper,
    FlexContainer,
    FormFooterState,
    Icon,
    Input,
    Link,
    SettingsFooter,
    SignOut,
    Switch
} from "@/components/shared";
import { __, sprintf } from "@wordpress/i18n";
import { useBlocker } from "@tanstack/react-router";
import { useAppContext } from "@/context/AppContext.tsx";
import { useAuthenticationData } from "@/hooks/useAuthenticationData.tsx";
import { useUserSettingsData } from "@/hooks/useUserSettingsData.tsx";

/**
 * The Account Settings section in Settings.
 *
 * Is a `<form>` component which contains {@link Block}(s). This way the form's
 * onSubmit attribute can be used and a submit callback function doesn't have
 * to be passed down to the button in the {@link SettingsFooter}. No other button
 * with type "submit" should be added anywhere in the subtree of this component.
 *
 * Retrieves all Query, Mutation and Form data from {@link useUserSettingsData}.
 *
 * Contains a {@link useBlocker} which requests user confirmation to leave or
 * refresh the page if there are unsaved changes.
 *
 */
const AccountSettings = () => {
    const { pluginData, dynamicPluginUrl } = useAppContext();

    const {
        userSettingsDataQuery: {
            data: settingsData,
            isLoading,
            error: queryError,
            errorUpdateCount,
            refetch
        },
        userSettingsFormData: {
            handleSubmit,
            formState: { errors: formValidationErrors, isDirty },
            getValues,
            resetField,
            control,
        },
        updateUserSettingsDataMutation: { mutate: onSubmit, isPending }
    } = useUserSettingsData();

    const {
        logoutMutation: { mutate: logoutUser }
    } = useAuthenticationData({ reloadOnLogout: true });

    useBlocker({
        shouldBlockFn: () => {
            if (!isDirty) {
                return false; // Dont block
            }

            const shouldLeave = window.confirm(
                /*translators: this text is taken directly from FireFox's native pop-up for unsaved changes. Please use that text for your language.*/
                __("This page is asking you to confirm that you want to leave — information you’ve entered may not be saved.", "metricool"),
            );

            return !shouldLeave;
        },
        enableBeforeUnload: isDirty,
    });

    return (
        <form id={"account-settings"} onSubmit={handleSubmit((values) => onSubmit(values))} className={"flex flex-col min-w-full md:min-w-[50%]"}>
            <FlexContainer direction={"column"}>
                <Block id={"account"} className={"rounded-md"}>
                    <BlockHeader id={"account-header"} title={__("Account settings", "metricool")}/>
                    <SignOut id={"sign-out"} onSignOut={() => logoutUser()} currentUserEmail={pluginData.account?.user.mail ?? ""}/>
                    <Link
                        variant={"primary-ghost"}
                        href={dynamicPluginUrl.withPath("user-settings/access")}
                    >
                        {__("Change Password", "metricool")}
                        <Icon icon={"external-link"}/>
                    </Link>
                </Block>
                <Block id={"monthly-summary"} className={"rounded-t-md rounded-b-none"}>
                    <BlockHeader id={"monthly-summary-header"} title={__("Monthly summary", "metricool")}/>
                    {!settingsData ? (
                        <EmptyDataState
                            id={"account-settings-empty-data-state"}
                            error={queryError}
                            isLoading={isLoading}
                            errorUpdateCount={errorUpdateCount}
                            refetch={refetch}
                            supportTicketLink={pluginData.links.new_support_ticket}
                            emptyStateTitle={__("No Settings information", "metricool")}
                            emptyStateDescription={__("There appears to be no settings information available.", "metricool")}
                        />
                    ) : (
                        <FlexContainer direction={"column"}>
                            <FieldWrapper
                                id={"send-to-alternative-email-field"}
                                flexDirection={"row"}
                                className={"justify-between"}
                                label={__("Receive monthly summary", "metricool")}
                                control={control}
                                name={"sendToAlternativeEmail"}
                                render={(props) => (
                                    <Switch
                                        {...props}
                                        checked={props.value}
                                        onCheckedChange={
                                            (checked) => {
                                                props.onChange(checked);
                                                // If the switch is set to false, the alternativeEmail field is
                                                // reset so the form doesn't think there are unsaved changes on
                                                // this field or send these changes to be saved
                                                if (!checked) {
                                                    resetField("alternativeEmail");
                                                }
                                            }
                                        }
                                    />
                                )}
                            />
                            {/* Render the email input field only if the value of sendToAlternativeEmail is true */}
                            {getValues().sendToAlternativeEmail && (
                                <FlexContainer direction={"column"} className={"gap-1!"}>
                                    <FieldWrapper
                                        id={"alternative-email-field"}
                                        label={__("Custom e-mail for the monthly summary", "metricool")}
                                        control={control}
                                        name={"alternativeEmail"}
                                        render={(props) => (
                                            <Input
                                                {...props}
                                            />
                                        )}
                                    />
                                    {pluginData.account?.user.mail && !getValues().alternativeEmail && (
                                        <span className={"text-gray-400 pl-2"}>
                                            {sprintf(
                                                /*translators: variable is number the user's email address*/
                                                __("When this field is empty the monthly summary is sent to %1$s", "metricool"),
                                                [pluginData.account.user.mail]
                                            )}
                                        </span>
                                    )}
                                </FlexContainer>
                            )}
                        </FlexContainer>
                    )}
                </Block>
            </FlexContainer>
            <SettingsFooter id={"account-settings-footer"}>
                <FormFooterState id={"account-settings-form-state"} formHasUnsavedChanges={isDirty} formIsSubmitting={isPending} formHasErrors={Object.keys(formValidationErrors).length > 0}/>
            </SettingsFooter>
        </form>
    );
};

export { AccountSettings };