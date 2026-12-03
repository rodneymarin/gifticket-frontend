export interface RichTextSegment {
	text: string;
	bold: boolean;
}

/** Convierte `texto **negrita**` en segmentos, conservando el resto como texto normal. */
export function parseBoldSegments(text: string): RichTextSegment[] {
	const segments: RichTextSegment[] = [];
	let cursor = 0;

	while (cursor < text.length) {
		const start = text.indexOf("**", cursor);
		if (start === -1) {
			segments.push({ text: text.slice(cursor), bold: false });
			break;
		}

		const end = text.indexOf("**", start + 2);
		if (end === -1) {
			segments.push({ text: text.slice(cursor), bold: false });
			break;
		}

		if (start > cursor) {
			segments.push({ text: text.slice(cursor, start), bold: false });
		}
		segments.push({ text: text.slice(start + 2, end), bold: true });
		cursor = end + 2;
	}

	return segments;
}
