export const DEFAULT_DRIVE_FOLDER_ID = '1uhBlTkg3BoNowA7HpLlwUfj_ByyplTqy';
export const DEFAULT_DRIVE_FOLDER_URL =
  'https://drive.google.com/drive/folders/1uhBlTkg3BoNowA7HpLlwUfj_ByyplTqy?usp=sharing';

export interface DriveVideoFile {
  id: string;
  name: string;
  title: string;
  mimeType: string;
  description?: string;
  thumbnailLink?: string;
  highResThumbnail?: string;
  webViewLink?: string;
  webContentLink?: string;
  size?: string;
  createdTime?: string;
  modifiedTime?: string;
  category: string;
  orientation: 'landscape' | 'vertical' | 'square';
  width?: number;
  height?: number;
  durationMillis?: number;
  previewEmbedUrl: string;
}

export interface DriveFolderResult {
  folderId: string;
  folderName: string;
  folderUrl: string;
  videos: DriveVideoFile[];
  categories: string[];
}

export class DriveAuthError extends Error {
  constructor(message = 'Your Google Drive session expired. Please sign in again.') {
    super(message);
    this.name = 'DriveAuthError';
  }
}

interface RawDriveFile {
  id: string;
  name: string;
  mimeType: string;
  description?: string;
  thumbnailLink?: string;
  webViewLink?: string;
  webContentLink?: string;
  size?: string;
  createdTime?: string;
  modifiedTime?: string;
  videoMediaMetadata?: {
    width?: number;
    height?: number;
    durationMillis?: string | number;
  };
}

const VIDEO_EXT_REGEX = /\.(mp4|mov|webm|mkv|m4v|avi|wmv|flv|mpg|mpeg)$/i;
const FOLDER_MIME = 'application/vnd.google-apps.folder';

export function extractDriveFolderId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]{10,})/);
  if (folderMatch?.[1]) return folderMatch[1];

  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (idParamMatch?.[1]) return idParamMatch[1];

  if (/^[a-zA-Z0-9_-]{10,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

export function cleanVideoTitle(fileName: string): string {
  const withoutExt = fileName.replace(VIDEO_EXT_REGEX, '');
  const normalized = withoutExt.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return normalized || fileName;
}

export function upgradeThumbnailUrl(thumbnailLink?: string): string | undefined {
  if (!thumbnailLink) return undefined;
  return thumbnailLink.replace(/=s\d+(-c)?$/, '=s1280');
}

export function formatDuration(durationMillis?: number): string {
  if (!durationMillis || !Number.isFinite(durationMillis) || durationMillis <= 0) {
    return '--:--';
  }
  const totalSeconds = Math.round(durationMillis / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatTotalRuntime(videos: DriveVideoFile[]): string {
  const totalMs = videos.reduce((acc, v) => acc + (v.durationMillis ?? 0), 0);
  if (totalMs <= 0) return '00:00';
  return formatDuration(totalMs);
}

export function formatFileSize(sizeBytes?: string): string {
  if (!sizeBytes) return '';
  const bytes = Number(sizeBytes);
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function getResolutionLabel(width?: number, height?: number): string {
  if (!width || !height) return 'HD Video';
  const maxDim = Math.max(width, height);
  if (maxDim >= 3800) return '4K UHD';
  if (maxDim >= 2500) return '2.5K QHD';
  if (maxDim >= 1900) return '1080p HD';
  if (maxDim >= 1200) return '720p HD';
  return `${width}×${height}`;
}

export function formatDateShort(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function getOrientation(width?: number, height?: number): 'landscape' | 'vertical' | 'square' {
  if (!width || !height) return 'landscape';
  const ratio = width / height;
  if (ratio < 0.85) return 'vertical';
  if (ratio > 1.15) return 'landscape';
  return 'square';
}

function isVideoFile(file: RawDriveFile): boolean {
  return file.mimeType.startsWith('video/') || VIDEO_EXT_REGEX.test(file.name);
}

function mapDriveVideo(file: RawDriveFile, category: string): DriveVideoFile {
  const width = file.videoMediaMetadata?.width;
  const height = file.videoMediaMetadata?.height;
  const rawDuration = file.videoMediaMetadata?.durationMillis;
  const durationMillis =
    rawDuration !== undefined ? Number(rawDuration) : undefined;

  return {
    id: file.id,
    name: file.name,
    title: cleanVideoTitle(file.name),
    mimeType: file.mimeType,
    description: file.description?.trim() || undefined,
    thumbnailLink: file.thumbnailLink,
    highResThumbnail: upgradeThumbnailUrl(file.thumbnailLink),
    webViewLink:
      file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
    webContentLink: file.webContentLink,
    size: file.size,
    createdTime: file.createdTime,
    modifiedTime: file.modifiedTime,
    category,
    orientation: getOrientation(width, height),
    width,
    height,
    durationMillis: Number.isFinite(durationMillis) ? durationMillis : undefined,
    previewEmbedUrl: `https://drive.google.com/file/d/${file.id}/preview`,
  };
}

async function listFolderChildren(
  accessToken: string,
  folderId: string
): Promise<RawDriveFile[]> {
  const fields =
    'files(id,name,mimeType,description,thumbnailLink,webViewLink,webContentLink,size,createdTime,modifiedTime,videoMediaMetadata(width,height,durationMillis))';
  const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${encodeURIComponent(
    fields
  )}&orderBy=modifiedTime%20desc&pageSize=100&supportsAllDrives=true&includeItemsFromAllDrives=true`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 401) {
    throw new DriveAuthError();
  }

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const message =
      errBody?.error?.message ||
      `Unable to read Google Drive folder (HTTP ${res.status}).`;
    throw new Error(message);
  }

  const data = await res.json();
  return Array.isArray(data.files) ? data.files : [];
}

export async function fetchDriveFolderVideos(
  accessToken: string,
  folderId: string = DEFAULT_DRIVE_FOLDER_ID
): Promise<DriveFolderResult> {
  const metaUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
    folderId
  )}?fields=id,name,webViewLink&supportsAllDrives=true`;

  const [metaRes, rootChildren] = await Promise.all([
    fetch(metaUrl, { headers: { Authorization: `Bearer ${accessToken}` } }),
    listFolderChildren(accessToken, folderId),
  ]);

  if (metaRes.status === 401) {
    throw new DriveAuthError();
  }

  let folderName = 'AI Video Portfolio';
  let folderUrl = `https://drive.google.com/drive/folders/${folderId}`;
  if (metaRes.ok) {
    const meta = await metaRes.json();
    if (meta?.name) folderName = meta.name;
    if (meta?.webViewLink) folderUrl = meta.webViewLink;
  }

  const directVideos = rootChildren
    .filter(isVideoFile)
    .map((f) => mapDriveVideo(f, 'Featured'));

  // Also scan up to 6 immediate subfolders if the creator organized videos by category
  const subfolders = rootChildren
    .filter((f) => f.mimeType === FOLDER_MIME)
    .slice(0, 6);

  const nestedResults = await Promise.all(
    subfolders.map(async (sub) => {
      try {
        const items = await listFolderChildren(accessToken, sub.id);
        return items.filter(isVideoFile).map((f) => mapDriveVideo(f, sub.name));
      } catch {
        return [] as DriveVideoFile[];
      }
    })
  );

  const allVideos = [...directVideos, ...nestedResults.flat()];
  const categorySet = new Set<string>();
  allVideos.forEach((v) => {
    if (v.category && v.category !== 'Featured') {
      categorySet.add(v.category);
    }
  });

  return {
    folderId,
    folderName,
    folderUrl,
    videos: allVideos,
    categories: Array.from(categorySet),
  };
}

export async function fetchAuthenticatedVideoBlob(
  accessToken: string,
  fileId: string,
  signal?: AbortSignal
): Promise<string> {
  const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
    fileId
  )}?alt=media&supportsAllDrives=true`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  });

  if (res.status === 401) {
    throw new DriveAuthError();
  }
  if (!res.ok) {
    throw new Error(`Could not stream video file (HTTP ${res.status}).`);
  }

  const blob = await res.blob();
  return URL.createObjectURL(blob);
}
