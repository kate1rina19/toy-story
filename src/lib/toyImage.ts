const MAX_FILE_BYTES = 10 * 1024 * 1024;
// Залишаємо запас до ліміту тіла запиту Vercel.
const MAX_DATA_URL_LENGTH = 4_000_000;

export async function prepareToyImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/') || file.size >= MAX_FILE_BYTES || file.size === 0) {
    throw new Error('Обери зображення розміром менше 10 МБ.');
  }

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('invalid image');

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas unavailable');
    let scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    for (let attempt = 0; attempt < 8; attempt += 1) {
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL('image/jpeg', 0.85);
      if (data.startsWith('data:image/jpeg;') && data.length < MAX_DATA_URL_LENGTH) return data;
      scale *= 0.75;
    }
    throw new Error('image too large');
  } catch {
    throw new Error('Не вдалося прочитати фото. Обери інше зображення.');
  } finally {
    URL.revokeObjectURL(url);
  }
}
