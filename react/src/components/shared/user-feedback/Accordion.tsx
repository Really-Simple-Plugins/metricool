import {
    Accordion as PrimitiveAccordion,
    AccordionContent as PrimitiveAccordionContent,
    AccordionItem as PrimitiveAccordionItem,
    AccordionTrigger as PrimitiveAccordionTrigger,
} from "@/components/shared/primitives/accordion";
import { cn } from "cn";

type AccordionProps = {
    title: string,
};

/**
 * Custom extension of shadcn's single {@link PrimitiveAccordion} component.
 *
 * @uses {@link PrimitiveAccordion} from primitives
 * @see {@link Alert} - Alert implements this component
 *
 * @version 1.0.0
 */
const SingleAccordion = ({ children, className, title, id = "single-accordion" }: React.ComponentProps<"div"> & AccordionProps) => {
    return (
        <PrimitiveAccordion id={id} type={"single"} collapsible defaultValue={"single-item"} className={"w-full"}>
            <PrimitiveAccordionItem value={"single-item"} className={cn("[&>h3]:my-0 flex flex-col gap-2", className)}>
                <PrimitiveAccordionTrigger className={"font-bold text-md py-0 items-center cursor-pointer hover:no-underline"}>
                    {title}
                </PrimitiveAccordionTrigger>
                <PrimitiveAccordionContent className={"pb-2 text-md"}>
                    {children}
                </PrimitiveAccordionContent>
            </PrimitiveAccordionItem>
        </PrimitiveAccordion>
    );
};

export { SingleAccordion };