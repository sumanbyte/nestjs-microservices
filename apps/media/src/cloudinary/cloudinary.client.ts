import { v2 as cloudinary } from "cloudinary";


export function initCloudinary() {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_CLOUD_KEY;
    const apiSecret = process.env.CLOUDINARY_CLOUD_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
        throw new Error("Cloudinary credentials are not set");
    }

    cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret
    });

    return cloudinary;
}