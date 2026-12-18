// App Store data fetcher for build-time data loading
// Fetches app metadata from iTunes Lookup API

export interface AppStoreData {
  trackName: string;
  description: string;
  version: string;
  artworkUrl512: string;
  artworkUrl100: string;
  artworkUrl60: string;
  averageUserRating: number;
  userRatingCount: number;
  price: number;
  formattedPrice: string;
  minimumOsVersion: string;
  fileSizeBytes: string;
  releaseDate: string;
  currentVersionReleaseDate: string;
  sellerName: string;
  primaryGenreName: string;
}

interface AppStoreApiResponse {
  resultCount: number;
  results: AppStoreData[];
}

const APP_ID = "6755695151";
const COUNTRY = "dk";
const API_URL = `https://itunes.apple.com/lookup?id=${APP_ID}&country=${COUNTRY}`;

// Every page layout asks for this data, so one build would otherwise hit the
// lookup API dozens of times (and get rate-limited into the fallback). The
// first call's promise is shared by all later calls.
let cached: Promise<AppStoreData | null> | undefined;

export function fetchAppStoreData(): Promise<AppStoreData | null> {
  cached ??= loadAppStoreData();
  return cached;
}

async function loadAppStoreData(): Promise<AppStoreData | null> {
  try {
    // A hung request must not stall the build: give up and use the fallback.
    const response = await fetch(API_URL, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) {
      console.warn(`App Store API returned ${response.status}`);
      return null;
    }

    const data: AppStoreApiResponse = await response.json();

    if (data.resultCount === 0 || !data.results[0]) {
      console.warn("No app found in App Store API response");
      return null;
    }

    console.info(`App Store lookup: ${API_URL} (version ${data.results[0].version})`);
    return data.results[0];
  } catch (error) {
    console.error("Failed to fetch App Store data:", error);
    return null;
  }
}

// Fallback data for when API fails
export const fallbackAppStoreData: AppStoreData = {
  trackName: "Event Stories: Party Planner",
  description:
    "Your complete event planning companion. Manage guest lists, track budgets, coordinate schedules, and organize vendors. Export professional PDF reports.",
  version: "1.0.0",
  artworkUrl512: "/logo.svg",
  artworkUrl100: "/logo.svg",
  artworkUrl60: "/logo.svg",
  averageUserRating: 0,
  userRatingCount: 0,
  price: 0,
  formattedPrice: "Free",
  minimumOsVersion: "17.0",
  fileSizeBytes: "0",
  releaseDate: "",
  currentVersionReleaseDate: "",
  sellerName: "Robert Jensen",
  primaryGenreName: "Productivity",
};

// Metadata structure for use in config
export interface AppStoreMetadata {
  version: string;
  rating: number;
  ratingCount: number;
  price: string;
  minimumOsVersion: string;
  lastUpdated: string;
  appIconUrl: string;
  description: string;
}

// Convert API data to config-friendly metadata
export function toAppStoreMetadata(data: AppStoreData): AppStoreMetadata {
  return {
    version: data.version,
    rating: data.averageUserRating,
    ratingCount: data.userRatingCount,
    price: data.formattedPrice,
    minimumOsVersion: data.minimumOsVersion,
    lastUpdated: data.currentVersionReleaseDate,
    appIconUrl: data.artworkUrl512,
    description: data.description,
  };
}
