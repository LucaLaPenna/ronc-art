export interface ProjectPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  category: string;
  photos: readonly ProjectPhoto[];
  comparison?: {
    before: ProjectPhoto;
    after: ProjectPhoto;
  };
}

// Add only approved, genuine completed projects and local image paths.
export const projects: readonly Project[] = [];
