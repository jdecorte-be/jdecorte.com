"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
// `m` requires a LazyMotion ancestor loading `domMax` (for the layoutId
// animation below) — provided by LazyMotionProvider further up the tree.
import { m } from "motion/react";
import * as React from "react";

import { cn } from "@/lib/utils";

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<
	React.ElementRef<typeof TabsPrimitive.List>,
	React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
	<TabsPrimitive.List
		ref={ref}
		className={cn(
			"relative inline-flex h-10 items-center justify-center rounded-lg border border-[hsl(var(--border))] bg-[rgba(15,16,21,0.75)] p-1 text-[#F2F0EA]/55 backdrop-blur-sm",
			className,
		)}
		{...props}
	/>
));
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
	React.ElementRef<typeof TabsPrimitive.Trigger>,
	React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, children, ...props }, ref) => {
	const [isActive, setIsActive] = React.useState(false);
	const internalRef = React.useRef<HTMLButtonElement>(null);

	React.useEffect(() => {
		const element = internalRef.current;
		if (!element) return;

		const observer = new MutationObserver(() => {
			setIsActive(element.getAttribute("data-state") === "active");
		});

		observer.observe(element, {
			attributes: true,
			attributeFilter: ["data-state"],
		});

		// Initial check
		setIsActive(element.getAttribute("data-state") === "active");

		return () => observer.disconnect();
	}, []);

	React.useImperativeHandle(ref, () => internalRef.current!);

	return (
		<TabsPrimitive.Trigger
			ref={internalRef}
			className={cn(
				"relative inline-flex items-center justify-center whitespace-nowrap rounded-md px-6 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-primary-400/60 disabled:pointer-events-none disabled:opacity-50",
				"data-[state=active]:text-white",
				"hover:text-[#F2F0EA]/90",
				className,
			)}
			{...props}
		>
			<span className="relative z-10">{children}</span>
			{isActive && (
				<m.div
					layoutId="activeTab"
					className="absolute inset-0 rounded-md border border-primary-400/40 bg-primary-600 shadow-[0_0_14px_rgba(239,71,121,0.25)]"
					transition={{
						type: "spring",
						stiffness: 500,
						damping: 30,
					}}
				/>
			)}
		</TabsPrimitive.Trigger>
	);
});
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
	React.ElementRef<typeof TabsPrimitive.Content>,
	React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
	<TabsPrimitive.Content
		ref={ref}
		className={cn(
			"mt-2 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-950 focus-visible:ring-offset-2 dark:ring-offset-gray-950 dark:focus-visible:ring-gray-300",
			className,
		)}
		{...props}
	/>
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

const TabsContents = React.forwardRef<
	HTMLDivElement,
	React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
	<div ref={ref} className={cn("", className)} {...props} />
));
TabsContents.displayName = "TabsContents";

export { Tabs, TabsContent, TabsContents, TabsList, TabsTrigger };
