export type Onboarding = {
    mode: OnboardingMode;
    state: OnboardingState;
};
export type OnboardingMode = {
    show_welcome_screen: boolean;
    forced_login: boolean;
    lost_connection: boolean;
};
export type OnboardingState = {
    completed: boolean;
    authenticated: boolean;
    blog_id_selected: boolean;
};
export type PluginData = {
    nonce: string,
    x_wp_nonce: string,
    ajax_url: string,
    rest_url: string,
    rest_namespace: string,
    rest_version: string,
    api_url: string,
    dashboard_url: string,
    site_url: string,
    assets_url: string,
    json_translations: string[],
    links: {
        legal_terms: string,
        new_support_ticket: string,
        base_url: string,
    },
    onboarding: Onboarding,
    support: string,
    metricool_base_url: string,
    metricool_help_url: string,
    locale: string,
    account?: {
        blog_id: string,
        user_id: string,
        is_premium: boolean,
        user: {
            id: number,
            mail: string,
            language: string,
            name: string,
            lastName: string,
            timezone: string,
        }
    },
    google_recaptcha_url: string,
    google_recaptcha_key: string,
};
