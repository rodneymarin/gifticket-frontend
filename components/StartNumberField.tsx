"use client";

import { cn } from "@/lib/utils";
import { useId } from "react";

interface StartNumberFieldProps {
	value: 0 | 1;
	onChange: (value: 0 | 1) => void;
	disabled?: boolean;
	description?: string;
}

export function StartNumberField({ value, onChange, disabled = false, description }: StartNumberFieldProps) {
	const name = `start-number-${useId()}`;

	return (
		<div className="flex flex-col gap-2">
			<div role="radiogroup" aria-label="Numeración inicial" className="grid grid-cols-2 gap-2">
				{([0, 1] as const).map((option) => (
					<label
						key={option}
						className={cn(
							"flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
							value === option ? "border-primary bg-primary/10 text-primary" : "hover:border-primary/50",
							disabled && "pointer-events-none opacity-50"
						)}
					>
						<input
							type="radio"
							name={name}
							value={option}
							checked={value === option}
							onChange={() => onChange(option)}
							disabled={disabled}
							className="sr-only"
						/>
						{option === 0 ? "Desde 00" : "Desde 01"}
					</label>
				))}
			</div>
			{description && <p className="text-sm text-muted-foreground">{description}</p>}
		</div>
	);
}
