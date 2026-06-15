// imageUtil.js — чтение и сжатие картинок в data URL.
// Картинки уменьшаются и пережимаются в JPEG, чтобы не раздувать базу.

// Читает файл, масштабирует до maxSize по большей стороне, отдаёт data URL (JPEG).
export function fileToCompressedDataURL(file, maxSize = 512, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('NOT_IMAGE'));
      return;
    }
    // 3 МБ — потолок исходника
    if (file.size > 3 * 1024 * 1024) {
      reject(new Error('TOO_BIG'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('NOT_IMAGE'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('READ_ERROR'));
    reader.readAsDataURL(file);
  });
}
