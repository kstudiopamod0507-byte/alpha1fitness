export function formatWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '94774821900';
  if (digits.startsWith('0') && digits.length === 10) {
    return `94${digits.slice(1)}`;
  }
  if (digits.startsWith('7') && digits.length === 9) {
    return `94${digits}`;
  }
  return digits;
}

export function formatRs(amount: number): string {
  if (!Number.isFinite(amount)) return '0';
  return Math.round(amount).toLocaleString('en-US');
}

export function buildShopOrderMessage(params: {
  itemName: string;
  price: number;
  qty: number;
  total: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
}): string {
  return [
    'Hello ALPHA 1! Order ekak!',
    `Item: ${params.itemName}`,
    `Price: Rs. ${formatRs(params.price)}`,
    `Qty: ${params.qty}`,
    `Total: Rs. ${formatRs(params.total)}`,
    `Name: ${params.customerName}`,
    `Phone: ${params.customerPhone}`,
    `Address: ${params.customerAddress}`,
  ].join('\n');
}

export function buildJoinMessage(params: {
  customerName: string;
  customerPhone: string;
  packageName: string;
  price: number;
}): string {
  return [
    'Hello ALPHA 1! Join wenna one!',
    `Name: ${params.customerName}`,
    `Phone: ${params.customerPhone}`,
    `Package: ${params.packageName}`,
    `Price: Rs. ${formatRs(params.price)}`,
  ].join('\n');
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const cleanNumber = formatWhatsAppNumber(whatsappNumber);
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function triggerExternalLink(url: string): void {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const maxDim = 760;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        let quality = 0.76;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 180000 && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (dataUrl.length > 195000) {
          reject(new Error('Compressed image is still too large. Please use a smaller file or image URL.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function buildMapEmbedUrl(mapLink: string, address: string): string {
  const cleanLink = mapLink.trim();
  const cleanAddress = address.trim() || 'Colombo, Sri Lanka';
  if (cleanLink.includes('output=embed') || cleanLink.includes('/maps/embed')) {
    return cleanLink;
  }
  const qMatch = cleanLink.match(/[?&]q=([^&]+)/);
  if (qMatch?.[1]) {
    return `https://maps.google.com/maps?q=${qMatch[1]}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }
  const atMatch = cleanLink.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atMatch) {
    return `https://maps.google.com/maps?q=${atMatch[1]},${atMatch[2]}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }
  return `https://maps.google.com/maps?q=${encodeURIComponent(cleanAddress)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}
