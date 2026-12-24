import type { Project } from "@prisma/client";
import { safeUrl } from "./data";

type ResearchImage = { source: string; credit: string; label: string };
type ProjectVisual = {
  src: string;
  alt: string;
  label?: string;
  source?: string;
  credit?: string;
  illustrative?: boolean;
};

const researchImages: Record<string, ResearchImage | undefined> = {
  "nambiar-district-25": {
    source: "https://district25.nambiarbuilders.com/officialsite",
    credit: "Nambiar Builders",
    label: "Artist’s impression",
  },
  "abhee-celestial-city": {
    source:
      "https://abheeventures.com/bangalore/projects/abhee-celestial-city/",
    credit: "Abhee Ventures",
    label: "Artist’s impression",
  },
  "mahindra-blossom": {
    source:
      "https://www.mahindralifespaces.com/newsroom/press-release/2025/mahindra-lifespaces-announces-the-launch-of-mahindra-blossom-a-net-zero-waste-residential-project-in-whitefield-bengaluru/",
    credit: "Mahindra Lifespaces",
    label: "Artist’s impression",
  },
  "tvs-emerald-avalon": {
    source: "https://www.tvsemerald.com/projects/tvs-emerald-avalon/",
    credit: "TVS Emerald",
    label: "Artist’s impression",
  },
  "godrej-epoque": {
    source: "https://godrejepoque.in/",
    credit: "Godrej Epoque sales partner",
    label: "Artist’s impression",
  },
};

const illustrations = new Map([
  ["brigade-vaanagaram", "apartments"],
  ["godrej-premium-plots", "plots"],
]);

export function projectVisual(
  project: Pick<Project, "slug" | "name" | "demo" | "image">,
): ProjectVisual | undefined {
  const supplied = safeUrl(project.image);
  if (supplied) return { src: supplied, alt: project.name };
  if (!project.demo) return;
  const researched = researchImages[project.slug];
  if (researched) {
    return {
      ...researched,
      src: `/images/projects/${project.slug}.webp`,
      alt: `${researched.label} of ${project.name}`,
    };
  }
  const illustration = illustrations.get(project.slug);
  if (illustration) {
    return {
      src: `/images/projects/${illustration}.png`,
      alt: `AI illustration of residential ${illustration}`,
      label: "AI illustration",
      illustrative: true,
    };
  }
}
