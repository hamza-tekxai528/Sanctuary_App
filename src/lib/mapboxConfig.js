export const MAPBOX_PUBLIC_KEY =
  'PLACEHOLDER;

/**
 * Reverse geocode: lat, long -> address string using Mapbox Geocoding API
 */
export const reverseGeocode = async (lat, long) => {
  try {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${long},${lat}.json?access_token=${MAPBOX_PUBLIC_KEY}&limit=1`;
    const res = await fetch(url);
    const data = await res.json();
    const feature = data?.features?.[0];
    return feature?.place_name ?? `${lat.toFixed(4)}, ${long.toFixed(4)}`;
  } catch {
    return `${lat.toFixed(4)}, ${long.toFixed(4)}`;
  }
};
