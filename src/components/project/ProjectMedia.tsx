import Image from "next/image";
import { ViewTransition } from "react";

import { projectMediaName } from "@/lib/projects";
import type { Project } from "@/types/api";

import LoopVideo from "./LoopVideo";

interface ProjectMediaProps {
  project: Pick<Project, "slug" | "title" | "image" | "video">;
  /** Classes for the box; it must have a size (aspect ratio or absolute inset). */
  className?: string;
  sizes: string;
  priority?: boolean;
  /** Describe the image (hero) or leave it decorative (cards next to the title). */
  alt?: string;
  /**
   * Morph into / out of the same project's media on the next page. Only one element
   * per page may carry a project's name.
   */
  shared?: boolean;
}

/** A project's cover image, or its video loop with the image as poster. */
export default function ProjectMedia({ project, className = "", sizes, priority, alt = "", shared }: ProjectMediaProps) {
  const box = (
    <div className={`relative overflow-hidden bg-bg ${className}`}>
      {project.video ? (
        <LoopVideo src={project.video} poster={project.image} className="absolute inset-0 size-full object-cover object-top" />
      ) : (
        project.image && (
          <Image src={project.image} alt={alt} fill sizes={sizes} priority={priority} className="object-cover object-top" />
        )
      )}
    </div>
  );

  if (!shared) return box;

  return (
    <ViewTransition name={projectMediaName(project.slug)} share="morph" default="none">
      {box}
    </ViewTransition>
  );
}
