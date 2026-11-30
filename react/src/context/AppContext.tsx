import React, { createContext, type Dispatch, useContext, useEffect, useReducer, } from "react";
import HttpClient from "@/api/HttpClient.tsx";
import { setLocaleData } from "@wordpress/i18n";
import type { PeriodFilterOption } from "@/components/custom";
import DynamicUrl from "@/support/helpers/DynamicUrl.tsx";
import type { PluginData } from "@/types/PluginData.gen";

// @ts-expect-error the rsp variable is globally set in the DashboardController
// but the tsc complains it can't find it
const PLUGIN_DATA: PluginData = window.rsp.plugin;
const PLUGIN_API_URL = PLUGIN_DATA.api_url;

export interface AppContextState {
    pluginData: PluginData,
    httpClient: HttpClient,
    dispatch?: Dispatch<ReducerAction>,
    dashboardSettings: {
        activePeriodFilter?: PeriodFilterOption,
        activeWebsiteAnalyticsTab?: number,
        activeProgressTab?: number,
    },
    dynamicPluginUrl: DynamicUrl
}

const initialAppState: AppContextState = {
    pluginData: PLUGIN_DATA,
    httpClient: new HttpClient({
        NONCE: PLUGIN_DATA.nonce,
        X_WP_NONCE: PLUGIN_DATA.x_wp_nonce,
        PLUGIN_API_URL: PLUGIN_API_URL,
    }),
    dashboardSettings: {},
    dynamicPluginUrl: new DynamicUrl({
        baseUrl: PLUGIN_DATA.metricool_base_url,
    }).setSearchParams({
        ...(PLUGIN_DATA.account?.blog_id && { blogId: PLUGIN_DATA.account.blog_id }),
        ...(PLUGIN_DATA.account?.user_id && { userId: PLUGIN_DATA.account.user_id }),
    }),
};

const setTranslations = () => {
    PLUGIN_DATA.json_translations.forEach((translationString: string) => {
        try {
            const translations = JSON.parse(translationString);
            const localeData = translations.locale_data?.metricool ?? translations.locale_data?.messages;
            if (!localeData) {
                return;
            }
            localeData[""].domain = "metricool";
            setLocaleData(localeData, "metricool");
        } catch (error) {
            console.error(error);
        }
    });
};

// Register translations at module load, before any component renders,
// so __() calls during the initial render are already translated
setTranslations();

/**
 * Context for global variables.
 * Used by the whole app to access the App state.
 */
const AppContext = createContext<Required<AppContextState> | null>(null);

/**
 * Hook to access the App context.
 * @returns The App context value
 */
export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw Error("useAppContext can only be used by child components inside the AppContextProvider");
    }
    return context;
};

/**
 * The main App Context Component
 * Gives its children access to all items specified in the AppContext interface
 * @returns The Context Provider component
 */
export const AppContextProvider = ({ children }: { children: React.ReactNode }) => {
    const [appState, dispatch] = useReducer(
        appStateReducer,
        initialAppState
    );

    useEffect(() => {
        const pluginMainScriptElement = document.querySelector("script[id='metricool-main-script-js-extra']");
        if (pluginMainScriptElement) {
            pluginMainScriptElement.remove();
        }
        // @ts-expect-error same as above
        // setting to undefined so it is no longer accessible in the browser devtools console
        window.rsp.plugin = undefined;
    }, []);

    return (
        <AppContext.Provider
            value={{
                pluginData: appState.pluginData,
                httpClient: appState.httpClient,
                dispatch,
                dashboardSettings: appState.dashboardSettings,
                dynamicPluginUrl: appState.dynamicPluginUrl,
            }}
        >
            {children}
        </AppContext.Provider>
    );
};

type PartialAppContextState = Partial<Omit<AppContextState, "pluginData"> & { pluginData: Partial<PluginData> }>;

interface ReducerAction {
    dispatchType: "setOnboardingState" | "setAccountData" | "resetAccountData" | "setDashboardModalClosed" | "setDashboardSetting",
    change?: PartialAppContextState,
}

const appStateReducer = (state: AppContextState, action: ReducerAction): AppContextState => {
    switch (action.dispatchType) {
        case "setOnboardingState": {
            return {
                ...state,
                ...(action?.change?.pluginData && {
                    pluginData: {
                        ...state.pluginData,
                        ...(action?.change?.pluginData.onboarding && { onboarding: { ...action?.change?.pluginData.onboarding } })
                    }
                })
            };
        }
        case "setAccountData": {
            return {
                ...state,
                ...(action?.change?.pluginData && {
                    pluginData: {
                        ...state.pluginData,
                        ...(action?.change?.pluginData.account && { account: { ...action?.change?.pluginData.account } })
                    }
                })
            };
        }
        case "resetAccountData": {
            // never edit state directly, make a copy
            const stateCopy = { ...state };
            stateCopy.pluginData = { ...state.pluginData };
            delete stateCopy.pluginData.account;
            return stateCopy;
        }
        case "setDashboardModalClosed": {
            return {
                ...state,
                pluginData: {
                    ...state.pluginData,
                    onboarding: {
                        ...state.pluginData.onboarding,
                        mode: { ...state.pluginData.onboarding.mode, show_welcome_screen: false }
                    }
                }
            };
        }
        case "setDashboardSetting": {
            if (!action.change) {
                throw new Error("No new values provided");
            }
            return {
                ...state,
                dashboardSettings: {
                    ...state.dashboardSettings,
                    ...action?.change?.dashboardSettings
                },
            };
        }
        default: {
            throw new Error("Unknown action: " + action.dispatchType);
        }
    }
};
