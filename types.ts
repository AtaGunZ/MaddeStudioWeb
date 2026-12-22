export enum Language {
  EN = 'EN',
  TR = 'TR'
}


export interface ContentText {
  [Language.EN]: string;
  [Language.TR]: string;
}

export type WorkPart = 'interactive' | 'product' | 'form';

export interface Project {
  id: string;
  part?: WorkPart;               // which of the three parts of the Works entry it belongs to
  title: string;
  description: ContentText;
  image: string;
  heroFit?: 'cover' | 'contain';
  heroPosition?: string; // object-position for cover crops, e.g. '50% 75%'
  hero_bg?: string;
  heroVideo?: { src: string; poster?: string; aspect: string; caption?: ContentText }; // plays in place of the hero image, uncropped
  extraVideos?: { src: string; poster?: string; aspect: string; caption?: ContentText }[]; // more films under the hero film, each at its own aspect
  client: string;
  clientLogo?: string;
  year: string;
  services: string[];
  challenge: ContentText;
  solution: ContentText;
  gallery: GalleryItem[];
}

export type GalleryItem =
  | { type: 'image'; src: string; colSpan?: 1 | 2 }
  | { type: 'video'; src: string; colSpan?: 1 | 2; poster?: string; autoPlay?: boolean; muted?: boolean; loop?: boolean; customAspect?: string; soundToggle?: boolean; playOnView?: boolean }
  | { type: 'group'; items: { src: string; }[]; colSpan?: 1 | 2; cols?: 2 | 4 }
  | { type: 'text'; content: ContentText; title?: ContentText; colSpan?: 1 | 2 };

export interface Service {
  title: ContentText;
  process: ContentText;
  image: string;
}

export type VisualCard = {
  media:
    | { type: 'image'; src: string }
    | { type: 'video'; src: string; poster?: string }
    | { type: 'sequence'; frames: { src: string; label: string }[] };
  label: ContentText;
  caption?: ContentText;
  wide?: boolean;
};

export type FragmentBlock =
  | { kind: 'text'; content: ContentText }
  | { kind: 'cards'; title?: ContentText; items: VisualCard[] }
  | { kind: 'image'; src: string }
  | { kind: 'image-pair'; srcs: [string, string] }
  | { kind: 'figure'; src: ContentText; caption?: ContentText }
  | { kind: 'heading'; id: string; title: ContentText; level?: 2 | 3 }
  | { kind: 'specs'; rows: { label: ContentText; value: ContentText }[] }
  | { kind: 'table'; columns: ContentText[]; rows: ContentText[][]; caption?: ContentText }
  | { kind: 'credits'; content: ContentText };

export interface Fragment {
  id: string;
  title: ContentText;
  type: ContentText;
  date: string;
  image: string;
  content?: ContentText;
  blocks?: FragmentBlock[];
  loadBlocks?: () => Promise<FragmentBlock[]>; // instead of blocks, for a long text: fetched when its page opens
}

export interface Client {
  id: string;
  name: string;
  logo: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: ContentText;
  bio?: ContentText;
  image?: string;
  isLead?: boolean;
}