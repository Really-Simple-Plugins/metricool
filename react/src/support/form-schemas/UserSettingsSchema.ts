import { z } from "zod";
import { __ } from "@wordpress/i18n";

const userSettingsFormSchema = z.object({
    sendToAlternativeEmail: z.boolean(),
    alternativeEmail: z.union([
        z.email({
            error: () => __("Please enter a valid email address", "metricool"),
        }),
        z.literal(""),
    ]),
}).required();

export default userSettingsFormSchema;