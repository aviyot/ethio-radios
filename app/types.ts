export interface Radio {
  id: string;
  name: string;
  src: string;
  oldSrcs?: string[];
  contact: string;
  icon?: string;
}

export interface PageParams {
  params: Promise<{
    slug: string;
  }>;
}
