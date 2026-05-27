"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionRevealProps {
	children: ReactNode;
	className?: string;
}

export default function SectionReveal({ children, className }: SectionRevealProps) {
	const ref = useRef<HTMLElement | null>(null);
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		if (!ref.current) return;

		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						setVisible(true);
						observer.unobserve(entry.target);
					}
				});
			},
			{ threshold: 0.3 }
		);

		observer.observe(ref.current);

		return () => observer.disconnect();
	}, []);

	return (
		<section ref={ref} className={cn("transition-all duration-1000 ease-out will-change-transform", visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8", className)} >
			{children}
		</section>
	);
}
