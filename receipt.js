import { check } from "./ledger.js";
export async function receipt(file) {
  check(
    file.size <= 24000000 &&
      /^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type),
    "请选择 24 MB 以内的照片",
  );
  const img = new Image(),
    url = URL.createObjectURL(file),
    canvas = document.createElement("canvas");
  try {
    img.src = url;
    await img.decode();
    for (const max of [1600, 1280, 960]) {
      const ratio = Math.min(1, max / Math.max(img.width, img.height));
      canvas.width = Math.max(1, img.width * ratio);
      canvas.height = Math.max(1, img.height * ratio);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const photo = canvas.toDataURL("image/jpeg", 0.79);
      if (photo.startsWith("data:image/jpeg;") && photo.length <= 550000)
        return photo;
    }
    throw Error("照片压缩后仍过大，请裁剪后重试");
  } finally {
    URL.revokeObjectURL(url);
    canvas.width = 1;
  }
}
