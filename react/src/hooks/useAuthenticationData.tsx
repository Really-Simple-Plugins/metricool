import { useAppContext } from "@/context/AppContext.tsx";
import type { PluginData } from "@/types/PluginData.gen";
import { useMutation } from "@tanstack/react-query";
import { showToast } from "@/components/shared";
import { z } from "zod";
import { generateRecaptchaToken } from "@/support/functions/utils.ts";
import OnboardingSchema from "@/support/form-schemas/OnboardingSchema.ts";
import { __, sprintf } from "@wordpress/i18n";

type AuthenticationDataProps = {
    reloadOnLogout?: boolean,
    logoutCallback?: () => void,
    signUpCallbacks?: {
        beforeSignUpCallback: () => void,
        onSignUpSuccessCallback: (onboarding: PluginData["onboarding"], account: Pick<Required<PluginData>, "account">["account"]) => void,
        onSignUpErrorCallback: () => void,
    }
}

/**
 * Hook for retrieving all data related to User Authentication.
 *
 * Contains a {@link useMutation} to make the sign-up request.
 */
const useAuthenticationData = ({ reloadOnLogout, logoutCallback, signUpCallbacks }: AuthenticationDataProps = {}) => {
    const { httpClient, dispatch, pluginData } = useAppContext();

    const signUpMutation = useMutation({
        onMutate: () => {
            signUpCallbacks?.beforeSignUpCallback();
        },
        mutationFn: async (formValues: Omit<z.infer<typeof OnboardingSchema>, "brand">) => {
            let token;
            try {
                token = await generateRecaptchaToken(pluginData.google_recaptcha_key, "signup");
            } catch (error) {
                console.error(error);
                throw new Error(sprintf(
                    /* translators: %1$s is opening link and %2$s is closing link */
                    __("Something went wrong. Please try again or %1$sleave a support message%2$s.", "metricool"),
                    `<a href="${pluginData.trusted_urls.new_support_ticket}" target="_blank">`,
                    "</a>",
                ));
            }

            return await httpClient.post("onboarding/create_account", {
                email: formValues.credentials.email,
                password: formValues.credentials.password,
                marketing: formValues.marketing,
                captcha: token,
                terms: formValues.terms,
            });
        },
        onSuccess: async (response) => {
            signUpCallbacks?.onSignUpSuccessCallback(response.data.onboarding, response.data.account);
        },
        onError: (error) => {
            signUpCallbacks?.onSignUpErrorCallback();
            console.error(error);
        }
    });

    const finishOnboardingMutation = useMutation({
        mutationFn: async (formValues: z.infer<typeof OnboardingSchema.shape.brand>) => {
            return httpClient.post("onboarding/finish_onboarding", {
                blogId: formValues.id,
            });
        },
        onSuccess: (response) => {
            dispatch({
                dispatchType: "setOnboardingState",
                change: { pluginData: { onboarding: { ...response.data.onboarding } } }
            });
        },
        onError: (error) => {
            console.error(error);
        }
    });

    const signInRedirectUrlMutation = useMutation({
        mutationFn: async () => {
            return httpClient.get("onboarding/oauth_redirect");
        },
        onSuccess: (response) => {
            window.location = response.data.redirect_url;
        },
        onError: (error) => {
            console.error(error);
        }
    });

    const logoutMutation = useMutation({
        mutationFn: async () => {
            return httpClient.post("logout");
        },
        onSuccess: (response) => {
            if (logoutCallback) {
                logoutCallback();
            }
            if (reloadOnLogout) {
                window.location.reload();
                return;
            }
            dispatch({
                dispatchType: "setOnboardingState",
                change: {
                    pluginData: {
                        onboarding: response.data
                    }
                }
            });
            dispatch({ dispatchType: "resetAccountData" });
        },
        onError: (error) => {
            console.error(error);
            showToast.error(error.message);
        }
    });

    return {
        signUpMutation: signUpMutation,
        finishOnboardingMutation: finishOnboardingMutation,
        signInRedirectUrlMutation: signInRedirectUrlMutation,
        logoutMutation: logoutMutation
    };
};

export { useAuthenticationData };