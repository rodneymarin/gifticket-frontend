import { cn } from "@/lib/utils";
import { cva, VariantProps } from "class-variance-authority";
import { Grid3x3 } from "lucide-react";
import { PropsWithChildren } from "react";
import { Image } from "@imagekit/next";

const rifaTitleImageVariants = cva(
	"bg-neutral-100 text-neutral-200 overflow-hidden shrink-0 rounded-lg overflow-hidden object-cover aspect-square rounded-2xl border overflow-hidden",
	{
		variants: {
			variant: {
				default: "h-16 w-16 md:h-20 md:w-20",
				large: "h-20 w-20 md:h-40 md:w-40",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	}
);

interface RifaTitleImageProps extends VariantProps<typeof rifaTitleImageVariants>, PropsWithChildren {
	src: string | undefined;
}

export function RifaTitleImage({ src, variant = "default", children }: RifaTitleImageProps) {
	// if (!src) {
	// 	return <Grid3x3 className={cn(rifaTitleImageVariants({ variant }), "text-neutral-200")} strokeWidth={0.5} />;
	// }

	return (
		<div className="flex flex-col gap-2 shrink-0">
			{src ? (
				<Image urlEndpoint="https://ik.imagekit.io/rodneymarin" src={src} width={500} height={500} alt="Rifa image" className={cn(rifaTitleImageVariants({ variant }))} />
			) : (
				<Grid3x3 className={cn(rifaTitleImageVariants({ variant }), "text-neutral-200")} strokeWidth={0.5} />
			)}
			{
				children
			}
		</div>

	);
}