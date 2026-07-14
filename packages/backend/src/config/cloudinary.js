import { v2 as cloudinary } from 'cloudinary';

let configured = false;

const requireEnv = (name, value) => {
	if (!value) throw new Error(`Missing env: ${name}`);
	return value;
};

export const ensureCloudinary = () => {
	if (configured) return cloudinary;
	const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
	const apiKey = process.env.CLOUDINARY_API_KEY;
	const apiSecret = process.env.CLOUDINARY_API_SECRET;
	// Only configure when all are present; otherwise throw when actually used
	cloudinary.config({
		cloud_name: requireEnv('CLOUDINARY_CLOUD_NAME', cloudName),
		api_key: requireEnv('CLOUDINARY_API_KEY', apiKey),
		api_secret: requireEnv('CLOUDINARY_API_SECRET', apiSecret),
		secure: true,
	});
	configured = true;
	return cloudinary;
};

export default cloudinary;
