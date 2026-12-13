export const APP_ID: string;
export const CT_MAX: number;
export const SITE_TOKEN: string;
export const LLMS_TOKEN: string;
export function campaignToken(token: string): string;
export interface CampaignOptions {
  preservePtFrom?: string;
  /** App Store storefront path segment, e.g. "fr". Omit for English. */
  storefront?: string | null;
}
export function storefrontFor(locale: string): string | null;
export function campaignUrl(token: string, options?: CampaignOptions): string;
export function siteCampaignToken(locale?: string): string;
export function siteAppStoreUrl(locale?: string): string;
export const SITE_APP_STORE_URL: string;
export const LLMS_APP_STORE_URL: string;
export function blogCampaignToken(slug: string): string;
export function blogCampaignUrl(
  slug: string,
  options?: CampaignOptions,
): string;
export function seoCampaignToken(slug: string): string;
export function seoCampaignUrl(
  slug: string,
  options?: CampaignOptions,
): string;
