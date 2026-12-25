'use client';

import { useEffect, useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  Camera,
  CloudSun,
  Download,
  FileText,
  FolderOpen,
  Gamepad2,
  Github,
  Home,
  Linkedin,
  Mail,
  MapPin,
  Milestone,
  Moon,
  Newspaper,
  PenLine,
  Search,
  Sun,
  User,
  Volume2,
  VolumeX,
  type LucideIcon,
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useDayNight } from '@/components/theme-toggle';
import { demos } from '@/data/demos';
import { placeKey, places } from '@/data/places';
import { email } from '@/data/social-links';
import { toast } from '@/hooks/use-toast';
import { useInstall } from '@/lib/install';
import { remember, useRemembered } from '@/lib/remember';
import { search } from '@/lib/search';
import { setSounds, soundsKey } from '@/lib/sounds';
import { wishFor } from '@/lib/weather';

type Item = { group: string; title: string; words?: string; icon?: LucideIcon; href?: string; run?: () => void };

const icons: Record<string, LucideIcon> = { Projects: FolderOpen, Posts: PenLine, Playground: Gamepad2 };
const playground: Item[] = demos.map(({ id, title, category, description }) => ({
  group: 'Playground',
  title,
  href: '/#demo-' + id,
  words: category + ' ' + description,
}));

let pages: Promise<Item[]> | undefined;
/** Projects and posts, asked for once per visit. */
function loadPages() {
  pages ??= fetch('/search.json').then((reply) => {
    if (!reply.ok) throw new Error('Search answered ' + reply.status);
    return reply.json();
  });
  pages.catch(() => (pages = undefined));
  return pages;
}

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(email);
    toast({ title: 'Email address copied', description: email });
  } catch {
    toast({ title: 'Your browser blocked copying', description: 'The address is ' + email });
  }
}

export function CommandList({ close }: { close: () => void }) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [found, setFound] = useState<Item[]>([]);
  const [missing, setMissing] = useState(false);
  const dark = useTheme().resolvedTheme === 'dark';
  const loud = useRemembered(soundsKey) === 'on';
  const turn = useDayNight();
  const install = useInstall();

  useEffect(() => {
    let left = false;
    loadPages()
      .then((items) => left || setFound(items))
      .catch(() => left || setMissing(true));
    return () => {
      left = true;
    };
  }, []);

  function go(href: string) {
    const { pathname, hash } = new URL(href, location.href);
    if (/^https?:|\.pdf$/.test(href)) window.open(href, '_blank', 'noopener');
    // The browser announces a change of address itself, which opens demos.
    else if (hash && pathname === location.pathname) location.assign(hash);
    else router.push(href);
  }
  const see = (change: () => void) => () => {
    change();
    if (location.pathname !== '/') router.push('/');
    else window.scrollTo({ top: 0 });
  };

  const commands: Item[] = [
    { group: 'Go to', title: 'Home', href: '/', icon: Home, words: 'start' },
    { group: 'Go to', title: 'All projects', href: '/projects/', icon: FolderOpen, words: 'work archive' },
    { group: 'Go to', title: 'Blog', href: '/blog/', icon: Newspaper, words: 'posts writing' },
    { group: 'Go to', title: 'About me', href: '/#about', icon: User, words: 'experience education career path' },
    { group: 'Go to', title: 'My path from İzmir to ATEZ', href: '/#career', icon: Milestone, words: 'career map school university work king' },
    { group: 'Go to', title: 'Write to me', href: '/#contact', icon: Mail, words: 'contact message form hire' },
    { group: 'Commands', title: 'Play King’s Run', href: '/#kings-run', icon: Gamepad2, words: 'game dog golden retriever' },
    { group: 'Commands', title: 'Test if you’re falling asleep', href: '/projects/drowsiness-detection/#try', icon: Camera, words: 'drowsiness detection eyes webcam alarm' },
    {
      group: 'Commands',
      title: dark ? 'Turn it into day' : 'Turn it into night',
      run: turn,
      icon: dark ? Sun : Moon,
      words: 'theme dark light mode',
    },
    {
      group: 'Commands',
      title: loud ? 'Turn sounds off' : 'Turn sounds on',
      run: () => setSounds(!loud),
      icon: loud ? VolumeX : Volume2,
      words: 'audio mute 8-bit',
    },
    { group: 'Commands', title: 'Copy my email address', run: () => void copyEmail(), icon: Mail, words: 'contact' },
    { group: 'Commands', title: 'Open my résumé', href: '/resume.pdf', icon: FileText, words: 'cv pdf' },
    { group: 'Commands', title: 'See my code on GitHub', href: 'https://github.com/mertaliclk', icon: Github },
    { group: 'Commands', title: 'Find me on LinkedIn', href: 'https://www.linkedin.com/in/mertaliclk/', icon: Linkedin },
    ...(install ? [{ group: 'Commands', title: 'Install this site as an app', run: install, icon: Download }] : []),
    ...places.map((place) => ({
      group: 'View from the hill',
      title: 'Look at ' + place.name,
      run: see(() => remember(placeKey, place.id)),
      icon: MapPin,
      words: 'city place ' + place.view,
    })),
    ...[
      ['Make it rain', 'rain'],
      ['Let it snow', 'snow'],
      ['Call in the fog', 'fog'],
      ['Start a thunderstorm', 'storm'],
      ['Show the real weather', null],
    ].map(([title, kind]) => ({
      group: 'View from the hill',
      title: title!,
      run: see(() => wishFor(kind)),
      icon: CloudSun,
      words: 'weather sky',
    })),
  ];

  const wanted = query.trim();
  const matches = wanted ? search([...found, ...playground, ...commands], wanted).slice(0, 30) : commands;
  // Groups stay together, in the order of their best match.
  const groups = [...new Set(matches.map(({ group }) => group))];
  const shown = groups.flatMap((group) => matches.filter((item) => item.group === group));
  const current = Math.min(active, shown.length - 1);

  useEffect(() => {
    document.getElementById(listId + current)?.scrollIntoView({ block: 'nearest' });
  }, [listId, current]);

  function choose(item: Item) {
    close();
    if (item.run) item.run();
    else go(item.href!);
  }

  return (
    <Dialog open onOpenChange={close}>
      <DialogContent
        className="command-menu"
        onKeyDown={(event) => {
          const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
          if (step && shown.length) {
            event.preventDefault();
            setActive((current + step + shown.length) % shown.length);
          } else if (event.key === 'Enter' && shown[current] && !event.nativeEvent.isComposing) {
            event.preventDefault();
            choose(shown[current]);
          }
        }}
      >
        <DialogTitle className="sr-only">Search and commands</DialogTitle>
        <DialogDescription className="sr-only">
          Type to search. Use the arrow keys to move and Enter to open.
        </DialogDescription>
        <label className="command-field">
          <Search size={20} aria-hidden="true" />
          <input
            role="combobox"
            aria-label="Search projects, posts, demos and commands"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={shown.length ? listId + current : undefined}
            placeholder="Search projects, posts, demos…"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
          />
        </label>
        <div className="command-options" id={listId} role="listbox" aria-label="Results">
          {groups.map((group) => (
            <div key={group} role="group" aria-label={group}>
              <p aria-hidden="true">{group}</p>
              {shown.map((item, index) => {
                if (item.group !== group) return null;
                const Icon = item.icon ?? icons[group];
                return (
                  <div
                    key={item.title}
                    id={listId + index}
                    role="option"
                    aria-selected={index === current}
                    onPointerMove={() => setActive(index)}
                    onClick={() => choose(item)}
                  >
                    <Icon size={18} aria-hidden="true" />
                    {item.title}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <p className="command-note" role="status">
          {!shown.length && `Nothing found for “${wanted}”. Try a technology, like Python or React.`}
          {missing && ' Projects and posts could not be loaded. Check your connection and open the search again.'}
        </p>
      </DialogContent>
    </Dialog>
  );
}
