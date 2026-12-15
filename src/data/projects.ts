import {
  bathroomRenovation,
  bathroomTiling,
  fullBathroomRenovation,
  kitchenSplashbackTiling,
  stairsRenovation,
} from './indoorProjects.ts';
import { kitchenBrickStyleSplashback } from './brickSplashbackProject.ts';
import { geometricKitchenSplashback } from './geometricSplashbackProject.ts';
import { gardenPatioAndSidePath, patioAndPaths } from './outdoorProjects.ts';
import type { Service, ServiceSlug } from './services.ts';

export interface ProjectPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
  featured?: boolean;
}

export interface ProjectVideo {
  src: string;
  poster: string;
  description: string;
  // Show a during-work video after the photographs instead of between the
  // before and after photographs.
  placeLast?: boolean;
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  category: string;
  // Each project appears on the page of every service listed here.
  services: readonly ServiceSlug[];
  photos: readonly ProjectPhoto[];
  // Set to false to keep a project's photos out of the homepage carousel
  // while it still uses its featured photo as the project card cover.
  homepageCarousel?: boolean;
  videos?: readonly ProjectVideo[];
  // Card cover for a project filmed only on video, with no photographs: a
  // poster frame from one of its videos. It is not shown in the gallery.
  videoCover?: ProjectPhoto;
  comparison?: {
    before: ProjectPhoto;
    after: ProjectPhoto;
  };
}

// Add only approved, genuine completed projects.
// List photos in project order (before, during, then after) so the gallery
// tells the story; videos follow the photos. Photos marked featured set the
// homepage carousel and the project card cover, strongest first.
export const projects: readonly Project[] = [
  patioAndPaths,
  bathroomTiling,
  gardenPatioAndSidePath,
  kitchenSplashbackTiling,
  bathroomRenovation,
  fullBathroomRenovation,
  stairsRenovation,
  geometricKitchenSplashback,
  kitchenBrickStyleSplashback,
];

export function coverPhoto(project: Project): ProjectPhoto | undefined {
  return (
    project.photos.find((photo) => photo.featured) ??
    project.photos[0] ??
    project.videoCover
  );
}

export function projectsForService(slug: ServiceSlug): readonly Project[] {
  return projects.filter((project) => project.services.includes(slug));
}

export function servicePhoto(service: Service): ProjectPhoto | undefined {
  const project = projects.find(({ slug }) => slug === service.photoProject);
  return project && coverPhoto(project);
}
