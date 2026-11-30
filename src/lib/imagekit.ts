import ImageKit from "imagekit";

export const imagekit = new ImageKit({
  publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
  urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT!,
});

export async function uploadReceiptImage(file: File) {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const response = await imagekit.upload({
    file: buffer,
    fileName: `nota-${Date.now()}-${file.name}`,
    folder: "/kasirnota/receipts",
  });

  return {
    url: response.url,
    fileId: response.fileId,
  };
}

export async function deleteReceiptImage(fileId: string) {
  try {
    await imagekit.deleteFile(fileId);
  } catch (error) {
    console.error("Gagal menghapus file di ImageKit:", error);
  }
}