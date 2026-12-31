export const MAX_PHOTO_INPUT_BYTES = 5 * 1024 * 1024;

const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_DIMENSION = 1200;
const JPEG_QUALITY = 0.88;

/**
 * Validates and shrinks a chosen photo in the browser before upload: fixes
 * EXIF orientation, caps the longest edge at 1200 px, and re-encodes as JPEG.
 */
export async function prepareTraineePhoto(file: File): Promise<File> {
    if (!ACCEPTED_TYPES.has(file.type)) {
        throw new Error("Choose a JPEG, PNG, or WebP image.");
    }

    if (file.size > MAX_PHOTO_INPUT_BYTES) {
        throw new Error("Photo must be 5 MB or smaller.");
    }

    let bitmap: ImageBitmap;

    try {
        bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
        throw new Error("This image could not be read. Try another photo.");
    }

    try {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
        const width = Math.max(1, Math.round(bitmap.width * scale));
        const height = Math.max(1, Math.round(bitmap.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");

        if (!context) {
            throw new Error("Your browser cannot prepare this photo.");
        }

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, width, height);
        context.drawImage(bitmap, 0, 0, width, height);

        const blob = await canvasToBlob(canvas);

        if (!blob) {
            throw new Error("Your browser cannot prepare this photo.");
        }

        const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";

        return new File([blob], `${baseName}.jpg`, {
            type: "image/jpeg",
            lastModified: Date.now(),
        });
    } finally {
        bitmap.close();
    }
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
    return new Promise((resolve) => {
        canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY);
    });
}
