import type { Artwork } from "@/db/schema";

const API_URL = "https://openaccess-api.clevelandart.org/api/artworks/";
const FIELDS = [
  "id",
  "title",
  "creators",
  "creation_date",
  "department",
  "images",
  "technique",
  "culture",
  "measurements",
  "creditline",
  "description",
  "type",
].join(",");

type ClevelandArtwork = {
  id: number;
  title?: string;
  creators?: { description?: string; name?: string; role?: string }[];
  creation_date?: string;
  department?: string;
  images?: {
    web?: { url?: string };
    print?: { url?: string };
  };
  technique?: string;
  culture?: string | string[];
  measurements?: string;
  creditline?: string;
  description?: string;
  type?: string;
};

function text(value: unknown) {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    return value
      .filter((entry): entry is string => typeof entry === "string")
      .map((entry) => entry.trim())
      .filter(Boolean)
      .join("; ");
  }
  return "";
}

function normalize(item: ClevelandArtwork): Artwork {
  const webUrl = text(item.images?.web?.url);
  return {
    id: item.id,
    title: text(item.title) || "Untitled",
    creators: (item.creators ?? [])
      .map((creator) => text(creator.description) || text(creator.name))
      .filter(Boolean)
      .join("; "),
    creationDate: text(item.creation_date),
    department: text(item.department),
    imageUrl: webUrl,
    highResUrl: text(item.images?.print?.url) || webUrl,
    technique: text(item.technique),
    medium: "",
    culture: text(item.culture),
    measurements: text(item.measurements),
    creditLine: text(item.creditline),
    description: text(item.description),
    objectType: text(item.type),
    lastSeenAt: Date.now(),
  };
}

export async function searchClevelandArtworks(
  query: string,
  skip = 0,
  limit = 24,
  culture = "",
) {
  const params = new URLSearchParams({
    has_image: "1",
    limit: String(limit),
    skip: String(skip),
    fields: FIELDS,
  });
  if (query.trim()) params.set("q", query.trim());
  if (culture.trim()) params.set("culture", culture.trim());

  const response = await fetch(`${API_URL}?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Cleveland Museum API returned ${response.status}.`);
  }
  const payload = (await response.json()) as {
    data?: ClevelandArtwork[];
    info?: { total?: number };
  };
  if (
    !Array.isArray(payload.data) ||
    typeof payload.info?.total !== "number"
  ) {
    throw new Error(
      "The Cleveland Museum API returned an unexpected response.",
    );
  }
  return {
    items: payload.data.map(normalize),
    total: payload.info.total,
  };
}

export async function fetchClevelandArtwork(id: number) {
  const response = await fetch(`${API_URL}${id}?fields=${FIELDS}`);
  if (!response.ok) {
    throw new Error(`Cleveland Museum API returned ${response.status}.`);
  }
  const payload = (await response.json()) as { data?: ClevelandArtwork };
  if (!payload.data || typeof payload.data.id !== "number") {
    throw new Error(
      "The Cleveland Museum API returned an unexpected response.",
    );
  }
  return normalize(payload.data);
}
