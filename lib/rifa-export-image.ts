import { getRifaStartNumber, type Rifa } from "@/app/models/rifa";
import { formatTicketNumber } from "@/app/models/ticket";
import { parseBoldSegments, type RichTextSegment } from "@/lib/rich-text";

export const RIFA_IMAGE_WIDTH = 1080;
export const RIFA_IMAGE_HEIGHT = 1380;

const PADDING = 48;
const INNER_WIDTH = RIFA_IMAGE_WIDTH - PADDING * 2;

// La cabecera (imagen + título + descripción) ocupa como máximo 1/2 de la altura.
const HEADER_TOP = 32;
const HEADER_MAX_BOTTOM = Math.round(RIFA_IMAGE_HEIGHT / 2);
const HEADER_BOTTOM_PADDING = 16;
const HEADER_IMAGE_SIZE = 250; // <= 1/4 del ancho (270 px)
const HEADER_GAP = 24;
const HEADER_TEXT_X = PADDING + HEADER_IMAGE_SIZE + HEADER_GAP;
const HEADER_TEXT_WIDTH = RIFA_IMAGE_WIDTH - PADDING - HEADER_TEXT_X;
const HEADER_TEXT_TOP = HEADER_TOP + 16;
const HEADER_IMAGE_BOTTOM = HEADER_TEXT_TOP + HEADER_IMAGE_SIZE;

const TABLE_GAP = 24;
const TABLE_BOTTOM = RIFA_IMAGE_HEIGHT - 60;
const CELL_GAP = 6;
const SOLD_COLOR = "#1D4ED8";
const SOLD_TEXT_COLOR = "#8FAEF0";

interface FittedText {
	fontSize: number;
	lineHeight: number;
	lines: string[];
}

interface RichLine {
	runs: RichTextSegment[];
	x: number;
	y: number;
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
	ctx.beginPath();
	ctx.roundRect(x, y, width, height, radius);
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
	const lines: string[] = [];

	for (const paragraph of text.split(/\r?\n/)) {
		const words = paragraph.trim().split(/\s+/).filter(Boolean);
		if (!words.length) {
			lines.push("");
			continue;
		}

		let current = "";
		for (const word of words) {
			const candidate = current ? `${current} ${word}` : word;
			if (ctx.measureText(candidate).width <= maxWidth) {
				current = candidate;
				continue;
			}

			if (current) {
				lines.push(current);
				current = "";
			}

			if (ctx.measureText(word).width <= maxWidth) {
				current = word;
				continue;
			}

			let chunk = "";
			for (const char of word) {
				if (chunk && ctx.measureText(chunk + char).width > maxWidth) {
					lines.push(chunk);
					chunk = char;
				} else {
					chunk += char;
				}
			}
			current = chunk;
		}
		if (current) {
			lines.push(current);
		}
	}

	return lines;
}

/** Reduce la fuente hasta que todo el texto quepa en el área disponible (nunca lo corta). */
function fitText(
	ctx: CanvasRenderingContext2D,
	text: string,
	maxWidth: number,
	maxHeight: number,
	options: { maxFontSize: number; minFontSize: number; fontWeight: number; lineHeightRatio: number; }
): FittedText {
	let fitted: FittedText | null = null;

	for (let fontSize = options.maxFontSize; fontSize >= options.minFontSize; fontSize--) {
		const lineHeight = Math.max(fontSize + 2, Math.round(fontSize * options.lineHeightRatio));
		ctx.font = `${options.fontWeight} ${fontSize}px Arial, sans-serif`;
		const lines = wrapText(ctx, text, maxWidth);
		fitted = { fontSize, lineHeight, lines };

		if (lines.length * lineHeight <= maxHeight) {
			return fitted;
		}
	}

	return fitted ?? { fontSize: options.minFontSize, lineHeight: options.minFontSize + 2, lines: [] };
}

const FONT_FAMILY = "Arial, sans-serif";

function fontFor(fontSize: number, bold: boolean): string {
	return `${bold ? 700 : 400} ${fontSize}px ${FONT_FAMILY}`;
}

function measureStyledText(ctx: CanvasRenderingContext2D, text: string, fontSize: number, bold: boolean): number {
	ctx.font = fontFor(fontSize, bold);
	return ctx.measureText(text).width;
}

function addStyledRun(runs: RichTextSegment[], text: string, bold: boolean) {
	if (!text) return;
	const last = runs[runs.length - 1];
	if (last && last.bold === bold) {
		last.text += text;
	} else {
		runs.push({ text, bold });
	}
}

function trimTrailingWhitespace(runs: RichTextSegment[]): RichTextSegment[] {
	const copy = runs.map((run) => ({ ...run }));
	while (copy.length) {
		const last = copy[copy.length - 1];
		if (!last) break;
		last.text = last.text.replace(/\s+$/, "");
		if (last.text) break;
		copy.pop();
	}
	return copy;
}

/**
 * Divide el texto en párrafos conservando el estilo de cada segmento. La negrita
 * se detecta sobre el texto completo, así que puede continuar entre saltos de línea.
 */
function parseRichParagraphs(text: string): RichTextSegment[][] {
	const paragraphs: RichTextSegment[][] = [[]];

	for (const segment of parseBoldSegments(text)) {
		const parts = segment.text.split(/\r?\n/);
		parts.forEach((part, index) => {
			if (index > 0) {
				paragraphs.push([]);
			}
			if (!part) {
				return;
			}
			addStyledRun(paragraphs[paragraphs.length - 1] as RichTextSegment[], part, segment.bold);
		});
	}

	return paragraphs;
}

/**
 * Coloca el texto a la derecha de la imagen. Solo cuando empieza un nuevo párrafo
 * (salto de línea) y ya está por debajo del cuadro, continúa usando todo el ancho.
 * Dentro de un mismo párrafo no cambia de columna aunque pase el borde inferior.
 */
function layoutRichText(
	ctx: CanvasRenderingContext2D,
	text: string,
	startX: number,
	startY: number,
	lineHeight: number,
	fontSize: number,
	narrowWidth: number,
	fullWidth: number,
	fullX: number,
	imageBottom: number
): { lines: RichLine[]; height: number; } {
	const lines: RichLine[] = [];
	let y = startY;

	for (const paragraphRuns of parseRichParagraphs(text)) {
		// El ancho se decide al iniciar el párrafo y se mantiene hasta el próximo salto.
		const paragraphX = y < imageBottom ? startX : fullX;
		const paragraphWidth = y < imageBottom ? narrowWidth : fullWidth;
		const tokens: { text: string; bold: boolean; whitespace: boolean; }[] = [];

		for (const segment of paragraphRuns) {
			for (const piece of segment.text.match(/\s+|\S+/g) ?? []) {
				tokens.push({ text: piece, bold: segment.bold, whitespace: /^\s+$/.test(piece) });
			}
		}

		let current: RichTextSegment[] = [];
		let currentWidth = 0;

		const flushLine = (allowBlank: boolean) => {
			const trimmed = trimTrailingWhitespace(current);
			if (trimmed.length) {
				lines.push({ runs: trimmed, x: paragraphX, y });
			} else if (allowBlank) {
				lines.push({ runs: [], x: paragraphX, y });
			}
			y += lineHeight;
			current = [];
			currentWidth = 0;
		};

		for (const token of tokens) {
			if (token.whitespace) {
				if (!current.length) continue;
				addStyledRun(current, token.text, token.bold);
				currentWidth += measureStyledText(ctx, token.text, fontSize, token.bold);
				continue;
			}

			const wordWidth = measureStyledText(ctx, token.text, fontSize, token.bold);
			if (currentWidth + wordWidth <= paragraphWidth) {
				addStyledRun(current, token.text, token.bold);
				currentWidth += wordWidth;
				continue;
			}

			if (current.length) {
				flushLine(false);
			}

			if (wordWidth <= paragraphWidth) {
				addStyledRun(current, token.text, token.bold);
				currentWidth = wordWidth;
				continue;
			}

			for (const char of token.text) {
				const charWidth = measureStyledText(ctx, char, fontSize, token.bold);
				if (currentWidth + charWidth > paragraphWidth && current.length) {
					flushLine(false);
				}
				addStyledRun(current, char, token.bold);
				currentWidth += charWidth;
			}
		}

		flushLine(true);
	}

	return { lines, height: y - startY };
}

function drawRichLines(ctx: CanvasRenderingContext2D, lines: RichLine[], fontSize: number) {
	for (const line of lines) {
		let x = line.x;
		for (const run of line.runs) {
			ctx.font = fontFor(fontSize, run.bold);
			ctx.fillText(run.text, x, line.y);
			x += ctx.measureText(run.text).width;
		}
	}
}

/** La imagen se obtiene por una ruta local para evitar canvas contaminado por CORS. */
async function loadTitleImage(src: string | undefined): Promise<ImageBitmap | null> {
	if (!src || !/^https?:\/\//i.test(src)) {
		return null;
	}

	try {
		const response = await fetch(`/api/rifa-image/${encodeURIComponent(src)}`);
		if (!response.ok) {
			return null;
		}
		return await createImageBitmap(await response.blob());
	} catch (error) {
		console.error("No se pudo cargar la imagen de la rifa:", error);
		return null;
	}
}

function drawTitleImage(ctx: CanvasRenderingContext2D, bitmap: ImageBitmap | null, x: number, y: number, size: number) {
	ctx.save();
	roundedRect(ctx, x, y, size, size, 20);
	ctx.fillStyle = "#E8EDF5";
	ctx.fill();
	ctx.clip();

	if (bitmap) {
		const scale = Math.max(size / bitmap.width, size / bitmap.height);
		const width = bitmap.width * scale;
		const height = bitmap.height * scale;
		ctx.drawImage(bitmap, x + (size - width) / 2, y + (size - height) / 2, width, height);
		bitmap.close();
	} else {
		ctx.strokeStyle = "#C3CEDD";
		ctx.lineWidth = 6;
		for (let column = 0; column < 3; column++) {
			for (let row = 0; row < 3; row++) {
				const cellSize = 36;
				const gap = 16;
				const originX = x + (size - (cellSize * 3 + gap * 2)) / 2;
				const originY = y + (size - (cellSize * 3 + gap * 2)) / 2;
				ctx.beginPath();
				ctx.roundRect(originX + column * (cellSize + gap), originY + row * (cellSize + gap), cellSize, cellSize, 6);
				ctx.stroke();
			}
		}
	}

	ctx.restore();
}

function drawTicketTable(ctx: CanvasRenderingContext2D, rifa: Rifa, soldNumbers: Set<number>, tableTop: number) {
	const total = rifa.maxNumber;
	const startNumber = getRifaStartNumber(rifa);
	const availableWidth = INNER_WIDTH;
	const availableHeight = TABLE_BOTTOM - tableTop;

	let bestColumns = 1;
	let bestCellSize = 0;
	for (let columns = 1; columns <= total; columns++) {
		const rows = Math.ceil(total / columns);
		const cellWidth = (availableWidth - CELL_GAP * (columns - 1)) / columns;
		const cellHeight = (availableHeight - CELL_GAP * (rows - 1)) / rows;
		const cellSize = Math.min(cellWidth, cellHeight);
		if (cellSize > bestCellSize) {
			bestCellSize = cellSize;
			bestColumns = columns;
		}
	}

	const columns = bestColumns;
	const rows = Math.ceil(total / columns);
	const cellSize = Math.floor(Math.min(bestCellSize, 200));
	const gridWidth = columns * cellSize + (columns - 1) * CELL_GAP;
	const gridHeight = rows * cellSize + (rows - 1) * CELL_GAP;
	const startX = (RIFA_IMAGE_WIDTH - gridWidth) / 2;
	const startY = tableTop + (availableHeight - gridHeight) / 2;
	const fontSize = Math.max(10, Math.min(30, Math.floor(cellSize * 0.42)));
	const cornerRadius = Math.min(12, cellSize / 4);

	ctx.font = `700 ${fontSize}px Arial, sans-serif`;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";

	for (let index = 0; index < total; index++) {
		const ticketNumber = startNumber + index;
		const x = startX + (index % columns) * (cellSize + CELL_GAP);
		const y = startY + Math.floor(index / columns) * (cellSize + CELL_GAP);
		const isSold = soldNumbers.has(ticketNumber);

		ctx.fillStyle = isSold ? SOLD_COLOR : "#FFFFFF";
		roundedRect(ctx, x, y, cellSize, cellSize, cornerRadius);
		ctx.fill();

		if (!isSold) {
			ctx.strokeStyle = "#D7DEEA";
			ctx.lineWidth = 1;
			ctx.stroke();
		}

		ctx.fillStyle = isSold ? SOLD_TEXT_COLOR : "#1F2937";
		ctx.fillText(formatTicketNumber(ticketNumber), x + cellSize / 2, y + cellSize / 2 + 1);
	}
}

export async function renderRifaImage(rifa: Rifa): Promise<HTMLCanvasElement> {
	const canvas = document.createElement("canvas");
	canvas.width = RIFA_IMAGE_WIDTH;
	canvas.height = RIFA_IMAGE_HEIGHT;

	const ctx = canvas.getContext("2d");
	if (!ctx) {
		throw new Error("Canvas 2D no disponible en este navegador");
	}

	ctx.fillStyle = "#FFFFFF";
	ctx.fillRect(0, 0, RIFA_IMAGE_WIDTH, RIFA_IMAGE_HEIGHT);
	ctx.textBaseline = "top";
	ctx.textAlign = "left";

	const bitmap = await loadTitleImage(rifa.titleImage);
	// La imagen siempre queda alineada arriba, a la misma altura que el título.
	drawTitleImage(ctx, bitmap, PADDING, HEADER_TEXT_TOP, HEADER_IMAGE_SIZE);

	const titleText = rifa.title.replace(/\*\*/g, "");
	const titleFit = fitText(ctx, titleText, HEADER_TEXT_WIDTH, 120, {
		maxFontSize: 34,
		minFontSize: 18,
		fontWeight: 700,
		lineHeightRatio: 1.2,
	});
	ctx.fillStyle = "#111827";
	ctx.font = `700 ${titleFit.fontSize}px Arial, sans-serif`;
	let textY = HEADER_TEXT_TOP;
	titleFit.lines.forEach((line) => {
		ctx.fillText(line, HEADER_TEXT_X, textY);
		textY += titleFit.lineHeight;
	});

	textY += 12;
	const descriptionStartY = textY;
	const hasDescription = Boolean(rifa.body?.trim());
	const description = hasDescription ? rifa.body as string : "Sin descripción";

	// Se elige la fuente más grande que quepa en el máximo del 50%; si el texto es
	// corto la cabecera se queda con lo que necesita y la tabla gana espacio.
	let descriptionFontSize = 12;
	let descriptionLines: RichLine[] = [];
	let descriptionHeight = 0;
	for (let fontSize = 24; fontSize >= 9; fontSize--) {
		const lineHeight = Math.max(fontSize + 2, Math.round(fontSize * 1.35));
		const layout = layoutRichText(
			ctx,
			description,
			HEADER_TEXT_X,
			descriptionStartY,
			lineHeight,
			fontSize,
			HEADER_TEXT_WIDTH,
			INNER_WIDTH,
			PADDING,
			HEADER_IMAGE_BOTTOM
		);
		descriptionFontSize = fontSize;
		descriptionLines = layout.lines;
		descriptionHeight = layout.height;
		if (descriptionStartY + layout.height <= HEADER_MAX_BOTTOM - 8) {
			break;
		}
	}

	ctx.fillStyle = hasDescription ? "#374151" : "#9CA3AF";
	drawRichLines(ctx, descriptionLines, descriptionFontSize);

	const textBottom = Math.max(HEADER_IMAGE_BOTTOM, descriptionStartY + descriptionHeight);
	const headerBottom = Math.min(HEADER_MAX_BOTTOM, textBottom + HEADER_BOTTOM_PADDING);
	const tableTop = headerBottom + TABLE_GAP;

	const soldNumbers = new Set((rifa.tickets ?? []).map((ticket) => ticket.ticketNumber));
	drawTicketTable(ctx, rifa, soldNumbers, tableTop);

	ctx.textAlign = "center";
	ctx.textBaseline = "alphabetic";
	ctx.fillStyle = "#9CA3AF";
	ctx.font = "500 18px Arial, sans-serif";
	ctx.fillText("gifticket.rodneymarin.com", RIFA_IMAGE_WIDTH / 2, RIFA_IMAGE_HEIGHT - 20);

	return canvas;
}
