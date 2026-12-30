export function extractDriveFileId(rawUrl: string | undefined | null): string {
  if (!rawUrl) return '';
  const trimmed = String(rawUrl).trim();
  if (!trimmed) return '';

  // Direct Drive /d/FILE_ID/ pattern
  const slashMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
  if (slashMatch?.[1]) return slashMatch[1];

  // Query param ?id=FILE_ID or &id=FILE_ID
  const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (idMatch?.[1]) return idMatch[1];

  // Bare Drive file ID (no slashes, no spaces, looks like an ID)
  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) {
    return trimmed;
  }

  return '';
}

export function resolveDriveImageUrls(rawUrl: string | undefined | null): {
  primary: string;
  fallback: string;
} {
  if (!rawUrl) return { primary: '', fallback: '' };
  const trimmed = String(rawUrl).trim();
  if (!trimmed) return { primary: '', fallback: '' };

  const fileId = extractDriveFileId(trimmed);
  if (fileId) {
    return {
      primary: `https://lh3.googleusercontent.com/d/${fileId}`,
      fallback: `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`,
    };
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return { primary: trimmed, fallback: '' };
  }

  return { primary: '', fallback: '' };
}
