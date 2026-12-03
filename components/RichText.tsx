import { parseBoldSegments } from "@/lib/rich-text";
import { Fragment } from "react";

interface RichTextProps {
	text?: string;
}

export function RichText({ text }: RichTextProps) {
	if (!text) {
		return null;
	}

	return (
		<>
			{parseBoldSegments(text).map((segment, index) => (
				segment.bold
					? <strong key={index}>{segment.text}</strong>
					: <Fragment key={index}>{segment.text}</Fragment>
			))}
		</>
	);
}
