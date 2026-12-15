import type { Project, ProjectPhoto, ProjectVideo } from './projects.ts';

export type ProjectMediaItem =
  | { kind: 'photo'; photo: ProjectPhoto }
  | { kind: 'video'; video: ProjectVideo };

const isAfterWork = (src: string) => src.includes('/after/');

// The gallery tells the project's story in order. A video filmed during the
// work (a key under /during/) sits between the before and after photographs,
// unless it is marked placeLast; all other videos follow the photographs.
export function projectMedia(project: Project): ProjectMediaItem[] {
  const photos = project.photos.map((photo): ProjectMediaItem => ({
    kind: 'photo',
    photo,
  }));
  const videos = (project.videos ?? []).map((video): ProjectMediaItem => ({
    kind: 'video',
    video,
  }));
  const duringVideos = videos.filter(
    (item) =>
      item.kind === 'video' &&
      item.video.src.includes('/during/') &&
      !item.video.placeLast,
  );
  const laterVideos = videos.filter((item) => !duringVideos.includes(item));
  const firstAfter = project.photos.findIndex((photo) =>
    isAfterWork(photo.src),
  );
  const split = firstAfter === -1 ? photos.length : firstAfter;
  return [
    ...photos.slice(0, split),
    ...duringVideos,
    ...photos.slice(split),
    ...laterVideos,
  ];
}
