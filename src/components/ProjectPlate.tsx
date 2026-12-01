import React from 'react';
import type { ProjectAspectRatio, ProjectObjectFit } from '../types/cms';

interface ProjectPlateProps {
  src: string;
  alt: string;
  aspectRatio?: ProjectAspectRatio;
  objectFit?: ProjectObjectFit;
  loading?: 'lazy' | 'eager';
}

export const ProjectPlate: React.FC<ProjectPlateProps> = ({
  src,
  alt,
  aspectRatio = 'landscape',
  objectFit = 'cover',
  loading = 'lazy',
}) => {
  const ratioClass =
    objectFit === 'original' ? 'fit-original' : `ratio-${aspectRatio} fit-${objectFit}`;

  return (
    <div className={`project-plate ${ratioClass}`}>
      <img src={src} alt={alt} loading={loading} />
    </div>
  );
};
