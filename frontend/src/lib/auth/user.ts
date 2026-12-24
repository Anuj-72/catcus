/**
 * Derives the two-letter avatar initials from a session user.
 * "Andrew Martin" -> "AM", falls back to the email's first letter.
 */
export function initialsFor(name: string, email: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const first = Array.from(parts[0])[0] ?? "";
    const last = Array.from(parts[parts.length - 1])[0] ?? "";
    return (first + last).toUpperCase();
  }
  if (parts.length === 1) {
    return Array.from(parts[0]).slice(0, 2).join("").toUpperCase();
  }
  return Array.from(email.trim())[0]?.toUpperCase() ?? "";
}
