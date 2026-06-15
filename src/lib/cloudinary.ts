import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export { cloudinary };

const ALLOWED_MIME = ["image/png", "image/jpeg", "image/jpg", "image/svg+xml"];
const MAX_BYTES = 10 * 1024 * 1024; // 10MB

export function validateUpload(mime: string, size: number) {
  if (!ALLOWED_MIME.includes(mime)) {
    throw new Error("Unsupported file type. Use PNG, JPG, or SVG.");
  }
  if (size > MAX_BYTES) {
    throw new Error("File too large. Max 10MB.");
  }
}

/** Upload a base64 / data URI to a folder, returns secure url + public id. */
export async function uploadImage(
  dataUri: string,
  folder = "velorex/designs"
) {
  const res = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: "image",
    overwrite: false,
  });
  return { url: res.secure_url, publicId: res.public_id, width: res.width, height: res.height };
}

export async function deleteImage(publicId: string) {
  return cloudinary.uploader.destroy(publicId);
}
