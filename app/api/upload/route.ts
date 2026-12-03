import { put } from "@vercel/blob";

/**
 * Sube la imagen de una rifa a Vercel Blob.
 * El token BLOB_READ_WRITE_TOKEN se lee del entorno automáticamente.
 */
export async function POST(request: Request) {
	try {
		const formData = await request.formData();
		const file = formData.get("file");

		if (!(file instanceof File)) {
			return Response.json({ error: "No se envió ninguna imagen." }, { status: 400 });
		}
		if (!file.type.startsWith("image/")) {
			return Response.json({ error: "El archivo debe ser una imagen." }, { status: 400 });
		}

		const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
		const blob = await put(`rifas/${crypto.randomUUID()}.${extension}`, file, {
			access: "private",
			contentType: file.type,
			addRandomSuffix: false,
		});

		return Response.json({ url: blob.url });
	} catch (error) {
		console.error("Error subiendo la imagen a Vercel Blob:", error);
		return Response.json({ error: "No se pudo subir la imagen." }, { status: 500 });
	}
}
