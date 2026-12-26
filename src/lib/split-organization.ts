/** Splits "Role - Organization" titles; titles without a dash are all role. */
export function splitOrganization(title: string): { role: string; organization?: string } {
  const match = title.match(/^(.*?)\s+[-–—]\s+(.+)$/)
  return match ? { role: match[1], organization: match[2] } : { role: title }
}
