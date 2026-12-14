import type { Locale } from "./types";

export const SITE_EMAIL = "munozquirosruben@gmail.com";
export const GITHUB_URL = "https://github.com/rubenmuqui";
export const LINKEDIN_URL = "https://www.linkedin.com/in/ruben-munoz-quiros";

export function getHomePath(locale: Locale): string {
  return locale === "en" ? "/en/" : "/";
}

export function getProjectPath(locale: Locale, slug: string): string {
  return locale === "en" ? `/en/project/${slug}/` : `/proyecto/${slug}/`;
}

export function translateRoute(pathname: string, targetLocale: Locale): string {
  const clean = pathname.replace(/\/+$/, "") || "/";

  const esProjectMatch = clean.match(/^\/proyecto\/([^/]+)$/);
  if (esProjectMatch) {
    return getProjectPath(targetLocale, esProjectMatch[1]);
  }

  const enProjectMatch = clean.match(/^\/en\/project\/([^/]+)$/);
  if (enProjectMatch) {
    return getProjectPath(targetLocale, enProjectMatch[1]);
  }

  return getHomePath(targetLocale);
}
