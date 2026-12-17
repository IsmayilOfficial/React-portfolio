import { TopicGroup } from '../data/projects';

interface PortfolioHeaderProps {
  activeGroup: TopicGroup;
  onSelectGroup: (group: TopicGroup) => void;
  onLaunchFeatured: () => void;
}

const NAV_ITEMS: { label: string; group: TopicGroup }[] = [
  { label: 'All Projects', group: 'All' },
  { label: 'Hooks & State', group: 'Hooks & State' },
  { label: 'Forms & Refs', group: 'Forms & Refs' },
  { label: 'Context & Reducer', group: 'Context & Reducer' },
  { label: 'Router & APIs', group: 'Router & APIs' },
];

export function PortfolioHeader({
  activeGroup,
  onSelectGroup,
  onLaunchFeatured,
}: PortfolioHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        <a
          href="/"
          className="text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          React Portfolio
        </a>

        <nav
          aria-label="Project categories"
          className="hidden lg:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeGroup === item.group;
            return (
              <button
                key={item.group}
                type="button"
                onClick={() => onSelectGroup(item.group)}
                className={`whitespace-nowrap shrink-0 cursor-pointer border-b-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm ${
                  isActive
                    ? 'border-blue-600 text-zinc-900 font-semibold'
                    : 'border-transparent text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onLaunchFeatured}
            className="whitespace-nowrap shrink-0 cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Launch Showcase
          </button>
        </div>
      </div>
    </header>
  );
}
