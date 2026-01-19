import { v2 as cloudinary } from "cloudinary"

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

const uploadOnCloudinary = async (file: Blob): Promise<string | null> => {
  if (!file) return null

  try {
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { resource_type: "auto" },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error("Upload failed"))
          } else {
            resolve(result as { secure_url: string })
          }
        }
      )

      uploadStream.end(buffer)
    })

    return result.secure_url
  } catch (error) {
    console.error("Cloudinary upload error:", error)
    return null
  }
}

export default uploadOnCloudinary
