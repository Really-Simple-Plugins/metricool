import { TaskStatusBadge } from "@/components/shared/dashboard/TaskStatusBadge";
import { Button } from "@/components/shared/forms/Button";
import { FlexContainer } from "@/components/shared/general/FlexContainer";
import { Icon } from "@/components/shared/user-feedback/Icon";
import { cn } from "cn";
import { Link } from "@/components/shared/general/Link";
import type { LinkProps as TanstackRouterLinkProps } from "@tanstack/react-router";
import type { RequiredProperty } from "@/types/utility/RequiredProperty";

type TaskAction = {
    text: string,
    target?: string,
    modal?: { id: string },
} & (
    | { route: RequiredProperty<TanstackRouterLinkProps, "to">["to"], link?: never }
    | { route?: never, link: string }
);

export type TaskProps = {
    id: string,
    text: string,
    label: string,
    status: "open" | "urgent" | "completed" | "dismissed" | "hidden",
    type: "required" | "optional",
    premium: boolean;
    special_feature: boolean,
    priority: number,
    action?: TaskAction,
};

const Task = ({
    id = "task",
    task: {
        status,
        text,
        action,
        type,
        label,
        premium,
        special_feature
    },
    badgeClass,
    onDismiss
}: {
    id?: string,
    task: TaskProps,
    badgeClass?: string,
    onDismiss?: () => void
}) => {
    const taskIsDismissable = type === "optional" && ["open", "urgent"].includes(status);

    return (
        <FlexContainer id={id} direction={"row"} className={"justify-between"}>
            <FlexContainer direction={"row"} className={"items-center"}>
                <TaskStatusBadge
                    status={status}
                    isPremium={premium}
                    isSpecialFeature={special_feature}
                    className={badgeClass}
                >
                    {label}
                </TaskStatusBadge>
                <div
                    className={cn(
                        "font-semibold",
                        {
                            "text-gray-400 line-through": (status === "dismissed"),
                        }
                    )}
                >
                    {text}
                </div>
            </FlexContainer>
            <FlexContainer direction={"row"} className={"items-center"}>
                {action && (
                    <Link
                        {...(
                            action.route
                                ? { route: action.route }
                                : { href: action.link }
                        )}
                        target={action.target ?? "_self"}
                    >
                        <span className={"text-nowrap"}>
                            {action.text}
                        </span>
                    </Link>
                )}
                <FlexContainer direction={"row"} className={"w-4 h-4 items-center justify-center"}>
                    {taskIsDismissable && (
                        <Button
                            variant={"icon"}
                            size={"icon"}
                            onClick={onDismiss}
                        >
                            <Icon icon={"close"}/>
                        </Button>
                    )}
                </FlexContainer>
            </FlexContainer>
        </FlexContainer>
    );
};

export { Task };