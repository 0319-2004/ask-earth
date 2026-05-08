export type TouristSpot = {
  id: string;
  name: string;
  description: string;
  category: string;
  latitude: number;
  longitude: number;
  city: string;
  openingHours: string;
  rating: number;
  tags: string[];
  imageAssetId: string;
  createdAt?: string;
  updatedAt?: string;
};

type CmsField = {
  id: string;
  key: string;
  type: string;
  value: unknown;
};

type CmsItem = {
  id: string;
  fields: CmsField[];
  createdAt: string;
  updatedAt: string;
};

type CmsResponse = {
  items: CmsItem[];
  totalCount: number;
  page: number;
  perPage: number;
};

const PER_PAGE = 100;

function getField<T>(fields: CmsField[], key: string): T | undefined {
  return fields.find((f) => f.key === key)?.value as T | undefined;
}

function mapItem(item: CmsItem): TouristSpot {
  const { id, fields, createdAt, updatedAt } = item;
  return {
    id,
    name: getField<string>(fields, "name") ?? "",
    description: getField<string>(fields, "description") ?? "",
    category: getField<string>(fields, "category") ?? "",
    latitude: getField<number>(fields, "latitude") ?? 0,
    longitude: getField<number>(fields, "longitude") ?? 0,
    city: getField<string>(fields, "city") ?? "",
    openingHours: getField<string>(fields, "opening_hours") ?? "",
    rating: getField<number>(fields, "rating") ?? 0,
    tags: getField<string[]>(fields, "tags") ?? [],
    imageAssetId: getField<string>(fields, "image") ?? "",
    createdAt,
    updatedAt,
  };
}

async function fetchItems(page: number): Promise<CmsResponse> {
  const baseUrl = process.env.REEARTH_CMS_BASE_URL;
  const workspace = process.env.REEARTH_CMS_WORKSPACE;
  const project = process.env.REEARTH_CMS_PROJECT;
  const model = process.env.REEARTH_CMS_MODEL;
  const token = process.env.REEARTH_CMS_TOKEN;

  const missing = (
    [
      ["REEARTH_CMS_BASE_URL", baseUrl],
      ["REEARTH_CMS_WORKSPACE", workspace],
      ["REEARTH_CMS_PROJECT", project],
      ["REEARTH_CMS_MODEL", model],
      ["REEARTH_CMS_TOKEN", token],
    ] as [string, string | undefined][]
  )
    .filter(([, v]) => !v)
    .map(([k]) => k);

  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }

  const url = `${baseUrl}/${workspace}/projects/${project}/models/${model}/items?page=${page}&perPage=${PER_PAGE}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`CMS API error: ${res.status} ${res.statusText}`);
  }

  return res.json() as Promise<CmsResponse>;
}

export type SearchFilters = {
  city?: string;
  category?: string;
  tags?: string[];
  keyword?: string;
};

export async function searchSpots(filters: SearchFilters): Promise<TouristSpot[]> {
  const spots = await getTouristSpots();
  return spots.filter((spot) => {
    if (filters.city && spot.city !== filters.city) return false;
    if (filters.category && spot.category !== filters.category) return false;
    if (filters.tags && !filters.tags.every((tag) => spot.tags.includes(tag))) return false;
    if (filters.keyword) {
      const kw = filters.keyword.toLowerCase();
      if (!spot.name.toLowerCase().includes(kw) && !spot.description.toLowerCase().includes(kw)) return false;
    }
    return true;
  });
}

export async function getTouristSpots(): Promise<TouristSpot[]> {
  const first = await fetchItems(1);
  const totalPages = Math.ceil(first.totalCount / PER_PAGE);

  const rest =
    totalPages > 1
      ? await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, i) => fetchItems(i + 2))
        )
      : [];

  return [...first.items, ...rest.flatMap((r) => r.items)].map(mapItem);
}
