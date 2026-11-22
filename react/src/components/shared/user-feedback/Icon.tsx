import { FontAwesomeIcon, type FontAwesomeIconProps } from "@fortawesome/react-fontawesome";
import { cn } from "@/support/functions/utils";
import {
    faArrowDown,
    faArrowRight,
    faArrowTrendDown,
    faArrowTrendUp,
    faArrowUp,
    faArrowUpRightFromSquare,
    faCheck,
    faChevronDown,
    faChevronLeft,
    faChevronRight,
    faChevronUp,
    faCircle as faSolidCircle,
    faCircleCheck,
    faCircleNotch,
    faClose,
    faDownload,
    faEye,
    faFilePdf,
    faFilter,
    faGear,
    faGlobe,
    faInbox,
    faInfo,
    faMagnifyingGlass,
    faMessage,
    faMinus,
    faPlus,
    faQuestion,
    faRocket,
    faRss,
    faSignOut,
    faSort,
    faSortAsc,
    faSortDesc,
    faSquareArrowUpRight,
    faTable,
} from "@fortawesome/free-solid-svg-icons";
import { faCalendar, faCircle, faGem, faPenToSquare, } from "@fortawesome/free-regular-svg-icons";
import {
    faBluesky,
    faFacebook,
    faInstagram,
    faLinkedin,
    faMeta,
    faPinterest,
    faThreads,
    faTiktok,
    faTwitch,
    faWhatsapp,
    faXTwitter,
    faYoutube,
} from "@fortawesome/free-brands-svg-icons";

const iconMap = {
    "close": faClose,
    "expand": faChevronDown,
    "collapse": faChevronUp,
    "check": faCheck,
    "file": faFilePdf,
    "download": faDownload,
    "external-link": faArrowUpRightFromSquare,
    "inline-external-link": faSquareArrowUpRight,
    "upsell": faGem,
    "edit": faPenToSquare,
    "settings": faGear,
    "web": faRss,
    "linkedIn": faLinkedin,
    "youtube": faYoutube,
    "twitter": faXTwitter,
    "instagram": faInstagram,
    "facebook": faFacebook,
    "threads": faThreads,
    "pinterest": faPinterest,
    "bluesky": faBluesky,
    "tiktok": faTiktok,
    "twitch": faTwitch,
    "meta": faMeta,
    "whatsapp": faWhatsapp,
    "up": faArrowUp,
    "down": faArrowDown,
    "left": faChevronLeft,
    "right": faChevronRight,
    "arrow-right": faArrowRight,
    "stable": faMinus,
    "ring": faCircle,
    "circle": faSolidCircle,
    "sort": faSort,
    "sort-asc": faSortAsc,
    "sort-desc": faSortDesc,
    "success": faCircleCheck,
    "loading": faCircleNotch,
    "rocket": faRocket,
    "table": faTable,
    "search": faMagnifyingGlass,
    "plus": faPlus,
    "trend-down": faArrowTrendDown,
    "trend-up": faArrowTrendUp,
    "preview": faEye,
    "sign-out": faSignOut,
    "calendar": faCalendar,
    "filter": faFilter,
    "inbox": faInbox,
};

const Gbp = ({ className, ...props }: Pick<IconProps, "className" | "style">) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="5.5 5.5 8 8"
        className={cn(className, "svg-inline--fa")}
        {...props}
    >
        <path fill="currentColor" d="M13.219 8.198c0 .51-.417.93-.93.93a.932.932 0 0 1-.93-.93c0 .51-.416.93-.93.93a.932.932 0 0 1-.929-.93c0 .51-.416.93-.93.93a.932.932 0 0 1-.93-.93c0 .51-.416.93-.93.93a.932.932 0 0 1-.929-.93l.517-2.015s.108-.402.487-.402h5.43c.379 0 .487.402.487.402l.517 2.015Zm-.372 1.376v2.901c0 .41-.335.744-.744.744H6.897a.746.746 0 0 1-.744-.744v-2.9a1.473 1.473 0 0 0 1.487-.216 1.489 1.489 0 0 0 1.86 0 1.49 1.49 0 0 0 1.86 0 1.48 1.48 0 0 0 1.487.215Zm-.744 1.908c0-.074 0-.152-.018-.234l-.012-.06H10.97v.435h.673a.52.52 0 0 1-.115.231.657.657 0 0 1-.469.19.729.729 0 0 1-.502-.209.687.687 0 0 1 .008-.959c.256-.26.68-.26.948-.011l.052.048.312-.316-.06-.052a1.134 1.134 0 0 0-.773-.301h-.003c-.302 0-.584.115-.796.323a1.11 1.11 0 0 0-.342.792c0 .298.115.573.327.778.216.212.517.338.825.338h.008c.297 0 .561-.108.755-.297.175-.179.286-.447.286-.696h-.001Z"></path>
    </svg>
);

const GoogleAds = ({ className, ...props }: Pick<IconProps, "className" | "style">) => (
    className?.includes("text-white") ? (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 256 256"
            className={cn(className, "svg-inline--fa")}
            {...props}
        >
            <g>
                <path d="M5.888,166.405103 L90.88,20.9 C101.676138,27.2558621 156.115862,57.3844138 164.908138,63.1135172 L79.9161379,208.627448 C70.6206897,220.906621 -5.888,185.040138 5.888,166.396276 L5.888,166.405103 Z" fill="#ffffff90"></path>
                <path d="M250.084224,166.401789 L165.092224,20.9055131 C153.210293,1.13172 127.619121,-6.05393517 106.600638,5.62496138 C85.582155,17.3038579 79.182155,42.4624786 91.0640861,63.1190303 L176.056086,208.632961 C187.938017,228.397927 213.52919,235.583582 234.547672,223.904686 C254.648086,212.225789 261.966155,186.175582 250.084224,166.419444 L250.084224,166.401789 Z" fill="currentColor"></path>
                <ellipse fill="currentColor" cx="42.6637241" cy="187.924414" rx="42.6637241" ry="41.6044138"></ellipse>
            </g>
        </svg>
    ) : (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 256 256"
            className={cn(className, "svg-inline--fa")}
            {...props}
        >
            <g>
                <path d="M5.888,166.405103 L90.88,20.9 C101.676138,27.2558621 156.115862,57.3844138 164.908138,63.1135172 L79.9161379,208.627448 C70.6206897,220.906621 -5.888,185.040138 5.888,166.396276 L5.888,166.405103 Z" fill="#fbbc04"></path>
                <path d="M250.084224,166.401789 L165.092224,20.9055131 C153.210293,1.13172 127.619121,-6.05393517 106.600638,5.62496138 C85.582155,17.3038579 79.182155,42.4624786 91.0640861,63.1190303 L176.056086,208.632961 C187.938017,228.397927 213.52919,235.583582 234.547672,223.904686 C254.648086,212.225789 261.966155,186.175582 250.084224,166.419444 L250.084224,166.401789 Z" fill="#4285f4"></path>
                <ellipse fill="#34a853" cx="42.6637241" cy="187.924414" rx="42.6637241" ry="41.6044138"></ellipse>
            </g>
        </svg>
    ));

const Faq = ({ className, ...props }: Omit<IconProps, "icon">) => (
    <span className={"size-4 relative"}>
        <FontAwesomeIcon icon={faMessage} className={cn(className, "absolute")} {...props} />
        <FontAwesomeIcon
            icon={faQuestion}
            className={cn(
                className,
                "absolute top-[--spacing(-.4)]",
                className?.includes("text-white") ? "fa-inverse" : "text-black"
            )}
            {...props}
            transform={"shrink-6"}
        />
    </span>
);

const Info = ({ className, ...props }: Omit<IconProps, "icon">) => (
    <span className={"size-4 relative"}>
        <FontAwesomeIcon icon={faCircle} className={cn(className, "absolute block!")} {...props} />
        <FontAwesomeIcon icon={faInfo} className={cn(className, "absolute block!")} {...props} transform={"shrink-8"}/>
    </span>
);

const Domain = ({ className, ...props }: Omit<IconProps, "icon">) => (
    <span className={"size-4 relative"}>
        <FontAwesomeIcon icon={faSolidCircle} className={cn(className, "absolute")} {...props}/>
        <FontAwesomeIcon icon={faGlobe} className={cn(className, "absolute")} {...props} transform={"shrink-3"} inverse/>
    </span>
);

const Error = ({ className, ...props }: Pick<IconProps, "className" | "style">) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
    >
        <path d="M12 16h.01"/>
        <path d="M12 8v4"/>
        <path d="M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z"/>
    </svg>
);

const Warning = ({ className, ...props }: Pick<IconProps, "className" | "style">) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
    >
        <path d="M12 17h.01"/>
        <path d="M12 9v4"/>
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/>
    </svg>
);

export type IconProps = {
    icon: keyof typeof iconMap | "gbp" | "googleAds" | "faq" | "info" | "domain" | "error" | "warning",
    inverse?: boolean,
} & Omit<FontAwesomeIconProps, "icon" | "size">;

/**
 *
 * @version 1.0.0
 */
const Icon = ({ icon, className, inverse, style, ...props }: IconProps) => {
    const isFontAwesomeIcon = Object.keys(iconMap).includes(icon);

    const classes = cn(
        className,
        {
            "size-4": (!isFontAwesomeIcon && !className?.split(" ").some((cssClass) => cssClass.startsWith("size-")))
        }
    );

    switch (icon) {
        case "gbp": {
            return (
                <Gbp className={classes} style={style}/>
            );
        }
        case "googleAds": {
            return (
                <GoogleAds className={classes} {...props}/>
            );
        }
        case "faq": {
            return (
                <Faq className={classes} {...props}/>
            );
        }
        case "info": {
            return (
                <Info className={classes} {...props}/>
            );
        }
        case "domain": {
            return (
                <Domain className={classes} {...props}/>
            );
        }
        case "error": {
            return (
                <Error className={classes} {...props}/>
            );
        }
        case "warning": {
            return (
                <Warning className={classes} {...props}/>
            );
        }
        default: {
            return (
                <FontAwesomeIcon
                    inverse={inverse}
                    icon={iconMap[icon]}
                    className={cn(
                        {
                            "animate-spin": (icon === "loading")
                        },
                        className
                    )}
                    {...props}
                />
            );
        }
    }
};

export { Icon };
