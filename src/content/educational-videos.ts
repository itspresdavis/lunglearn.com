import type { EducationalVideo } from "@/lib/video-catalog";

/**
 * Repository-managed supplements. Add a video only after verifying the original
 * upload. Clinical approval and an immutable review snapshot are required before
 * publication; discovery alone must never make a candidate visible to learners.
 */
export const educationalVideos: readonly EducationalVideo[] = [];
