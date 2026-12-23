function parseSiteUrl(siteUrl: string): URL | null {
  try {
    const normalizedUrl = siteUrl.startsWith("http")
      ? siteUrl
      : `https://${siteUrl}`;
    return new URL(normalizedUrl);
  } catch {
    return null;
  }
}

export function getFaviconUrl(siteUrl: string): string {
  const parsed = parseSiteUrl(siteUrl);
  if (!parsed) {
    return "";
  }

  return `https://icons.duckduckgo.com/ip3/${parsed.hostname}.ico`;
}

export function getStationIconCandidates(
  iconPath: string | undefined,
  siteUrl: string,
): string[] {
  const parsed = parseSiteUrl(siteUrl);
  const candidates = new Set<string>();

  if (iconPath) {
    if (iconPath.startsWith("https://")) {
      candidates.add(iconPath);
    } else if (iconPath.startsWith("http://")) {
      candidates.add(`https://${iconPath.slice("http://".length)}`);
    } else if (iconPath.startsWith("/") && parsed) {
      candidates.add(`${parsed.origin}${iconPath}`);
    } else {
      candidates.add(iconPath);
    }
  }

  if (parsed) {
    candidates.add(
      `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=64`,
    );
    candidates.add(`https://icons.duckduckgo.com/ip3/${parsed.hostname}.ico`);
  }

  return Array.from(candidates);
}
