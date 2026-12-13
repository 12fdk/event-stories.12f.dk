export interface BlogTeaser {
  slug: string;
  title: string;
  description: string;
  date: string;
  minutes: number;
  /** Post URL; defaults to /blog/<slug>/ (translated posts: /<locale>/blog/<slug>/). */
  href?: string;
}