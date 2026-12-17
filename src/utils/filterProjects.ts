import { PortfolioProject, TopicGroup } from '../data/projects';

export function filterProjects(
  projects: PortfolioProject[],
  group: TopicGroup,
  query: string
): PortfolioProject[] {
  const normalized = query.trim().toLowerCase();

  return projects.filter((project) => {
    const matchesGroup = group === 'All' || project.group === group;
    if (!matchesGroup) return false;

    if (!normalized) return true;

    const haystack = [
      String(project.number),
      project.title,
      project.topic,
      project.summary,
      ...project.concepts,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalized);
  });
}

export function getAdjacentProject(
  projects: PortfolioProject[],
  currentSlug: string,
  direction: 'prev' | 'next'
): PortfolioProject | null {
  if (projects.length === 0) return null;
  const index = projects.findIndex((p) => p.slug === currentSlug);
  if (index === -1) return projects[0];
  const nextIndex =
    direction === 'next'
      ? (index + 1) % projects.length
      : (index - 1 + projects.length) % projects.length;
  return projects[nextIndex];
}

export function formatProjectNumber(num: number): string {
  return String(num).padStart(2, '0');
}
