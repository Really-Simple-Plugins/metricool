import { createLazyFileRoute } from "@tanstack/react-router";
import { useGlobalContext } from "@/context/GlobalContext.tsx";
import { OnboardingLayout } from "@/layouts/OnboardingLayout.tsx";
import DOMPurify from "dompurify";
import { ToastContainer } from "@/components/shared";
import AuthorizedLayout from "@/layouts/AuthorizedLayout.tsx";
import { DashboardLayout } from "@/layouts/DashboardLayout.tsx";

export const Route = createLazyFileRoute("/")({
    component: Index,
});

/**
 * Defines what to render on the app's root route (`/`).
 *
 * Conditionally renders either the {@link DashboardLayout} or
 * {@link OnboardingLayout} based on the user's subscriptions data.
 *
 * Utilises lazy file routes for code splitting and ensuring the app loads
 * properly withing the WP ecosystem.
 *
 * Sets up a custom {@link DOMPurify} hook which removes elements with `href`
 * attributes that contain links not present in our list of `metricool_links`,
 * which is active for the entire app.
 *
 * Contains a {@link ToastContainer} to allow {@link showToast} to work.
 *
 */
function Index() {
    const { metricool } = useGlobalContext();

    /**
     * DOMPurify is used when `dangerouslySetInnerHtml` is required. This extra
     * function hooks in to the `afterSanitizeAttributes` step, and compares
     * the href attribute on elements added through `dangerouslySetInnerHtml` to
     * the list of metricool_links passed through the localized settings in the
     * backend. If the href doesn't match any of the urls, the element is removed.
     */
    DOMPurify.addHook("afterSanitizeAttributes", (node) => {
        const listOfAcceptedLinks = Object.values(metricool.metricool_links);
        const href = node.getAttribute("href");
        if (href && !listOfAcceptedLinks.includes(href)) {
            node.remove();
        }
    });

    return (
        <>
            {metricool.onboarding.state.completed ? (
                <AuthorizedLayout>
                    <DashboardLayout/>
                </AuthorizedLayout>
            ) : (
                <OnboardingLayout />
            )}
            {/* ToastContainer adds a 0px element to the DOM,
                meaning it is taken into account in flex layouts, e.g. a gap
                will be rendered either side of it.
                Added both here and in route.lazy.tsx, because adding it in
                __root.tsx results in a big chunk size.
            */}
            <ToastContainer/>
        </>
    );
}