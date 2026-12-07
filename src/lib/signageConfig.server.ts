import { promises as fs } from "node:fs";
import path from "node:path";

import {
  DEFAULT_SIGNAGE_STUDIO_CONFIG,
  mergeSignageStudioConfig,
  type SignageStudioConfig,
} from "./signageConfig";
import { DEFAULT_LOBBY_VIDEOS } from "./videoLibrary";
import type { LobbyVideoItem } from "../types/video";

const DATA_DIR = path.resolve(process.cwd(), ".data");
const CONFIG_FILE = path.join(DATA_DIR, "signage-config.json");
const PUBLIC_VIDEOS_DIR = path.resolve(process.cwd(), "public", "videos");

let memoryConfig: SignageStudioConfig | null = null;

const KNOWN_VIDEO_METADATA: Record<
  string,
  Partial<
    Pick<LobbyVideoItem, "title" | "subtitle" | "category" | "posterSrc" | "branch" | "durationSec">
  >
> = {
  "saban-builders.mp4": {
    title: "ח. סבן • צי משאיות מנוף ואתר הבנייה",
    subtitle: "מרצדס מנוף 615-41-002 ואיסוזו פלטה 651-51-701 — ח. סבן (1994) בע״מ",
    category: "תדמית ומיתוג",
    posterSrc: "/saban-builders.jpg",
    branch: "סניף החרש 10 - מגרש ראשי",
    durationSec: 12,
  },
  "saban-app-splash.mp4": {
    title: "מהפכת שירות בדלפק • אפליקציית סבן 2026",
    subtitle: "הזמנות קבלנים בלחיצה, מחשבוני כמויות וסגירת עגלות ישירות לדלפק",
    category: "אפליקציה ודיגיטל",
    posterSrc: "/videos/saban-app-splash.jpg",
    branch: "כל הסניפים",
    durationSec: 10,
  },
  "saban-drywall.mp4": {
    title: "מערכות גבס, שפכטל ובידוד מתקדם • אורבונד וסבן",
    subtitle: "לוחות גבס עמידי מים, צמר סלעים, פרופילי פלדה וברגי גבס בסניף התלמיד 6",
    category: "גבס ובידוד",
    posterSrc: "/videos/saban-drywall.jpg",
    branch: "סניף התלמיד 6 - אולם גבס וצבע",
    durationSec: 14,
  },
  "saban-noa-ai.mp4": {
    title: "הכירו את נועה • מוח שירות וייעוץ דיגיטלי חכם",
    subtitle: "ייעוץ מפרטים טכניים, חישוב כמויות מליטה ואיסוף עצמי מהיר",
    category: "שירות ודלפק",
    posterSrc: "/videos/saban-noa-ai.jpg",
    branch: "דלפק מכירות ושירות לקוחות",
    durationSec: 12,
  },
  "vi1.mp4": {
    title: "קליפ תדמית מגרש סבן • קמפיין שטח",
    subtitle: "אספקה ישירה לקבלנים ומערך לוגיסטי מתקדם בהוד השרון",
    category: "תדמית ומיתוג",
    posterSrc: "/saban-builders.jpg",
    branch: "סניף החרש 10",
    durationSec: 12,
  },
  "test.mp4": {
    title: "סרטון הדגמה • מסך לובי סבן",
    subtitle: "קליפ MP4 מקומי ממאגר השילוט של סניפי הוד השרון",
    category: "מותאם אישית",
    posterSrc: "/saban-builders.jpg",
    branch: "כל הסניפים",
    durationSec: 10,
  },
};

export async function discoverLocalVideoFiles(): Promise<LobbyVideoItem[]> {
  try {
    const entries = await fs.readdir(PUBLIC_VIDEOS_DIR, { withFileTypes: true });
    const videoFiles = entries
      .filter((e) => e.isFile() && /\.(mp4|webm|mov)$/i.test(e.name))
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b, "he"));

    if (videoFiles.length === 0) return DEFAULT_LOBBY_VIDEOS;

    return videoFiles.map((fileName) => {
      const meta = KNOWN_VIDEO_METADATA[fileName];
      const baseName = fileName.replace(/\.[^/.]+$/, "");
      const src = `/videos/${encodeURIComponent(fileName)}`;
      const matchingDefault = DEFAULT_LOBBY_VIDEOS.find(
        (v) => v.videoSrc === `/videos/${fileName}` || v.videoSrc === src,
      );

      if (matchingDefault) {
        return matchingDefault;
      }

      return {
        id: `local-file-${baseName.replace(/\s+/g, "-").toLowerCase()}`,
        title: meta?.title || baseName,
        subtitle: meta?.subtitle || `קובץ MP4 מקומי ממאגר /public/videos/${fileName}`,
        category: meta?.category || "מותאם אישית",
        videoSrc: src,
        posterSrc: meta?.posterSrc || "/saban-builders.jpg",
        durationSec: meta?.durationSec || 12,
        branch: meta?.branch || "סניף החרש 10 & התלמיד 6",
        enabled: true,
        sourceType: "local" as const,
        fallbackSrc: "/videos/saban-builders.mp4",
      };
    });
  } catch {
    return DEFAULT_LOBBY_VIDEOS;
  }
}

function mergeVideosWithDiscovered(
  configured: LobbyVideoItem[],
  discovered: LobbyVideoItem[],
): LobbyVideoItem[] {
  const seenSrc = new Set(configured.map((v) => decodeURIComponent(v.videoSrc)));
  const extras = discovered.filter((d) => !seenSrc.has(decodeURIComponent(d.videoSrc)));
  return [...configured, ...extras];
}

export async function readSignageStudioConfig(): Promise<{
  config: SignageStudioConfig;
  discoveredVideos: LobbyVideoItem[];
}> {
  const discoveredVideos = await discoverLocalVideoFiles();

  if (memoryConfig) {
    return {
      config: {
        ...memoryConfig,
        videos: mergeVideosWithDiscovered(memoryConfig.videos, discoveredVideos),
      },
      discoveredVideos,
    };
  }

  try {
    const raw = await fs.readFile(CONFIG_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<SignageStudioConfig>;
    const merged = mergeSignageStudioConfig(parsed);
    merged.videos = mergeVideosWithDiscovered(merged.videos, discoveredVideos);
    memoryConfig = merged;
    return { config: merged, discoveredVideos };
  } catch {
    const fallback: SignageStudioConfig = {
      ...DEFAULT_SIGNAGE_STUDIO_CONFIG,
      videos: mergeVideosWithDiscovered(DEFAULT_LOBBY_VIDEOS, discoveredVideos),
    };
    memoryConfig = fallback;
    return { config: fallback, discoveredVideos };
  }
}

export async function writeSignageStudioConfig(
  incoming: Partial<SignageStudioConfig>,
): Promise<SignageStudioConfig> {
  const { config: current, discoveredVideos } = await readSignageStudioConfig();
  const next = mergeSignageStudioConfig({
    ...current,
    ...incoming,
    updatedAt: new Date().toISOString(),
  });
  next.videos = mergeVideosWithDiscovered(next.videos, discoveredVideos);
  memoryConfig = next;

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(CONFIG_FILE, JSON.stringify(next, null, 2), "utf8");
  } catch {
    // Read-only serverless deployments keep in-memory + client localStorage sync
  }

  return next;
}
