import { getRifaStartNumber, type Rifa } from "@/app/models/rifa";
import { formatTicketNumber } from "@/app/models/ticket";

export const RIFA_IMAGE_WIDTH = 1080;
export const RIFA_IMAGE_HEIGHT = 1380;

const PADDING = 48;
const INNER_WIDTH = RIFA_IMAGE_WIDTH - PADDING * 2;

// El bloque de cabecera (imagen + título + descripción) ocupa 1/3 de la altura.
const HEADER_TOP = 32;
const HEADER_BOTTOM = Math.round(RIFA_IMAGE_HEIGHT / 3);
const HEADER_HEIGHT = HEADER_BOTTOM - HEADER_TOP;
const HEADER_IMAGE_SIZE = 250; // <= 1/4 del ancho (270 px)
const HEADER_GAP = 24;
const HEADER_TEXT_X = PADDING + HEADER_IMAGE_SIZE + HEADER_GAP;
const HEADER_TEXT_WIDTH = RIFA_IMAGE_WIDTH - PADDING - HEADER_TEXT_X;
const HEADER_TEXT_TOP = HEADER_TOP + 16;

const TABLE_TOP = HEADER_BOTTOM + 32;
const TABLE_BOTTOM = RIFA_IMAGE_HEIGHT - 60;
const CELL_GAP = 6;
const SOLD_COLOR = "#1D4ED8";

interface FittedText {
	fontSize: number;
	lineHeight: number;
	lines: string[];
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

function drawTicketTable(ctx: CanvasRenderingContext2D, rifa: Rifa, soldNumbers: Set<number>) {
	const total = rifa.maxNumber;
	const startNumber = getRifaStartNumber(rifa);
	const availableWidth = INNER_WIDTH;
	const availableHeight = TABLE_BOTTOM - TABLE_TOP;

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
	const startY = TABLE_TOP + (availableHeight - gridHeight) / 2;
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

		ctx.fillStyle = isSold ? "#FFFFFF" : "#1F2937";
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
	drawTitleImage(ctx, bitmap, PADDING, HEADER_TOP + (HEADER_HEIGHT - HEADER_IMAGE_SIZE) / 2, HEADER_IMAGE_SIZE);

	const titleFit = fitText(ctx, rifa.title, HEADER_TEXT_WIDTH, 120, {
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
	const hasDescription = Boolean(rifa.body?.trim());
	const description = hasDescription ? rifa.body as string : "Sin descripción";
	const descriptionFit = fitText(ctx, description, HEADER_TEXT_WIDTH, Math.max(20, HEADER_BOTTOM - textY - 8), {
		maxFontSize: 24,
		minFontSize: 9,
		fontWeight: 400,
		lineHeightRatio: 1.35,
	});
	ctx.fillStyle = hasDescription ? "#374151" : "#9CA3AF";
	ctx.font = `400 ${descriptionFit.fontSize}px Arial, sans-serif`;
	descriptionFit.lines.forEach((line) => {
		ctx.fillText(line, HEADER_TEXT_X, textY);
		textY += descriptionFit.lineHeight;
	});

	const soldNumbers = new Set((rifa.tickets ?? []).map((ticket) => ticket.ticketNumber));
	drawTicketTable(ctx, rifa, soldNumbers);

	ctx.textAlign = "center";
	ctx.textBaseline = "alphabetic";
	ctx.fillStyle = "#9CA3AF";
	ctx.font = "500 18px Arial, sans-serif";
	ctx.fillText("gifticket.rodneymarin.com", RIFA_IMAGE_WIDTH / 2, RIFA_IMAGE_HEIGHT - 20);

	return canvas;
}
