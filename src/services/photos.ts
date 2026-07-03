import type { Photo } from "../types/schema";

/**
 * No Photo feature exists in the v4 mock app yet — the schema reserves the
 * collection but Phase 2 doesn't build a UI for it. Empty until then.
 * TODO(Firebase): swap for getDocs on `teams/${teamId}/photos` +
 * Storage upload for `uploadedByParentId`'s own photos.
 */
const MOCK_PHOTOS: Photo[] = [];

export async function getPhotos(teamId: string): Promise<Photo[]> {
  return MOCK_PHOTOS.filter((p) => p.teamId === teamId);
}
