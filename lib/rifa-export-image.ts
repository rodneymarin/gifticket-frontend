import { getRifaStartNumber, type Rifa } from "@/app/models/rifa";
import { formatTicketNumber } from "@/app/models/ticket";

export const RIFA_IMAGE_WIDTH = 1080;
export const RIFA_IMAGE_HEIGHT = 1380;

const PADDING = 48;
const INNER_WIDTH = RIFA_IMAGE_WIDTH - PADDING * 2;
const HEADER_IMAGE_SIZE = 208;
const HEADER_IMAGE_TOP = 96;
const DESCRIPTION_TOP = 326;
const DESCRIPTION_HEIGHT = 272;
const PROGRESS_TOP = 632;
const TABLE_TOP = 700;
const TABLE_BOTTOM = 1320;
const CELL_GAP = 6;
const SOLD_COLOR = "#1D4ED8";

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
	ctx.beginPath();
	ctx.roundRect(x, y, width, height, radius);
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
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

	if (lines.length <= maxLines) {
		return lines;
	}

	const truncated = lines.slice(0, maxLines);
	let lastLine = truncated[maxLines - 1] ?? "";
	while (lastLine && ctx.measureText(`${lastLine}…`).width > maxWidth) {
		lastLine = lastLine.slice(0, -1);
	}
	truncated[maxLines - 1] = `${lastLine}…`;
	return truncated;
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

function drawTitleImage(ctx: CanvasRenderingContext2D, rifa: Rifa, bitmap: ImageBitmap | null) {
	const x = PADDING;
	const y = HEADER_IMAGE_TOP;

	ctx.save();
	roundedRect(ctx, x, y, HEADER_IMAGE_SIZE, HEADER_IMAGE_SIZE, 20);
	ctx.fillStyle = "#E8EDF5";
	ctx.fill();
	ctx.clip();

	if (bitmap) {
		const scale = Math.max(HEADER_IMAGE_SIZE / bitmap.width, HEADER_IMAGE_SIZE / bitmap.height);
		const width = bitmap.width * scale;
		const height = bitmap.height * scale;
		ctx.drawImage(bitmap, x + (HEADER_IMAGE_SIZE - width) / 2, y + (HEADER_IMAGE_SIZE - height) / 2, width, height);
		bitmap.close();
	} else {
		ctx.strokeStyle = "#C3CEDD";
		ctx.lineWidth = 6;
		for (let column = 0; column < 3; column++) {
			for (let row = 0; row < 3; row++) {
				const size = 36;
				const gap = 16;
				const originX = x + (HEADER_IMAGE_SIZE - (size * 3 + gap * 2)) / 2;
				const originY = y + (HEADER_IMAGE_SIZE - (size * 3 + gap * 2)) / 2;
				ctx.beginPath();
				ctx.roundRect(originX + column * (size + gap), originY + row * (size + gap), size, size, 6);
				ctx.stroke();
			}
		}
	}

	ctx.restore();
}

function drawProgress(ctx: CanvasRenderingContext2D, soldCount: number, total: number) {
	ctx.textAlign = "left";
	ctx.textBaseline = "top";
	ctx.fillStyle = SOLD_COLOR;
	ctx.font = "700 28px Arial, sans-serif";
	ctx.fillText(`${soldCount} de ${total} vendidos`, PADDING, PROGRESS_TOP);

	const barY = PROGRESS_TOP + 44;
	ctx.fillStyle = "#E5EAF2";
	roundedRect(ctx, PADDING, barY, INNER_WIDTH, 10, 5);
	ctx.fill();
	if (soldCount > 0) {
		ctx.fillStyle = SOLD_COLOR;
		roundedRect(ctx, PADDING, barY, Math.max(10, INNER_WIDTH * (soldCount / total)), 10, 5);
		ctx.fill();
	}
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
	const cellSize = Math.floor(Math.min(bestCellSize, 140));
	const gridWidth = columns * cellSize + (columns - 1) * CELL_GAP;
	const gridHeight = rows * cellSize + (rows - 1) * CELL_GAP;
	const startX = (RIFA_IMAGE_WIDTH - gridWidth) / 2;
	const startY = TABLE_TOP + (availableHeight - gridHeight) / 2;
	const fontSize = Math.max(10, Math.min(26, Math.floor(cellSize * 0.42)));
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

	ctx.fillStyle = "#6B7280";
	ctx.font = "500 24px Arial, sans-serif";
	ctx.fillText(rifa.name, PADDING, 44, INNER_WIDTH);

	drawTitleImage(ctx, rifa, await loadTitleImage(rifa.titleImage));

	ctx.fillStyle = "#111827";
	ctx.font = "700 40px Arial, sans-serif";
	const titleX = PADDING + HEADER_IMAGE_SIZE + 32;
	const titleLines = wrapText(ctx, rifa.title, RIFA_IMAGE_WIDTH - PADDING - titleX, 3);
	titleLines.forEach((line, index) => ctx.fillText(line, titleX, HEADER_IMAGE_TOP + 8 + index * 50));

	ctx.fillStyle = "#F3F6FC";
	roundedRect(ctx, PADDING, DESCRIPTION_TOP, INNER_WIDTH, DESCRIPTION_HEIGHT, 24);
	ctx.fill();
	const body = rifa.body?.trim() || "Sin descripción";
	ctx.fillStyle = rifa.body?.trim() ? "#374151" : "#9CA3AF";
	ctx.font = "400 28px Arial, sans-serif";
	const bodyLines = wrapText(ctx, body, INNER_WIDTH - 48, 5);
	bodyLines.forEach((line, index) => ctx.fillText(line, PADDING + 24, DESCRIPTION_TOP + 28 + index * 40));

	const soldNumbers = new Set((rifa.tickets ?? []).map((ticket) => ticket.ticketNumber));
	drawProgress(ctx, soldNumbers.size, rifa.maxNumber);
	drawTicketTable(ctx, rifa, soldNumbers);

	ctx.textAlign = "center";
	ctx.textBaseline = "alphabetic";
	ctx.fillStyle = "#9CA3AF";
	ctx.font = "500 18px Arial, sans-serif";
	ctx.fillText("gifticket.rodneymarin.com", RIFA_IMAGE_WIDTH / 2, RIFA_IMAGE_HEIGHT - 20);

	return canvas;
}
