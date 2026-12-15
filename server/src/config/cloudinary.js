import { v2 as cloudinary } from 'cloudinary'
const { CLOUDINARY_CLOUD_NAME: n, CLOUDINARY_API_KEY: k, CLOUDINARY_API_SECRET: s } = process.env
export const cloudinaryReady = Boolean(n && k && s)
if (cloudinaryReady) cloudinary.config({ cloud_name: n, api_key: k, api_secret: s, secure: true })
export { cloudinary }
