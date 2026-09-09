/**
 * Utility to generate candidate image paths for an event inside public/events_images/
 * Tries multiple common filename variations and extensions.
 */
export function getEventImageCandidates(eventName: string): string[] {
  if (!eventName) return ['/events_images/placeholder.jpg'];

  const cleanName = eventName.trim();
  const encodedName = encodeURIComponent(cleanName);
  const snakeName = cleanName.toLowerCase().replace(/\s+/g, '_');
  const kebabName = cleanName.toLowerCase().replace(/\s+/g, '-');
  const lowercaseName = cleanName.toLowerCase();

  const extensions = ['.jpg', '.png', '.webp', '.jpeg', '.PNG', '.JPG', '.WEBP', '.JPEG'];
  const candidates: string[] = [];

  // Exact encoded name
  extensions.forEach((ext) => candidates.push(`/events_images/${encodedName}${ext}`));
  // Snake case (code_rush.jpg)
  extensions.forEach((ext) => candidates.push(`/events_images/${snakeName}${ext}`));
  // Kebab case (code-rush.jpg)
  extensions.forEach((ext) => candidates.push(`/events_images/${kebabName}${ext}`));
  // Lowercase exact name
  extensions.forEach((ext) => candidates.push(`/events_images/${encodeURIComponent(lowercaseName)}${ext}`));

  // Final fallback is placeholder
  candidates.push('/events_images/placeholder.jpg');

  // Return deduplicated candidates list
  return Array.from(new Set(candidates));
}
