export const STUDIO_ASSETS = {
  heroCinema: '/src/assets/images/hero_cinema_frame_1798624074857.jpg',
  craftStoryboard: '/src/assets/images/craft_storyboard_vision_1798624104749.jpg',
  craftGenerative: '/src/assets/images/craft_generative_cinema_1798624112406.jpg',
  craftGrading: '/src/assets/images/craft_post_grading_1798624077465.jpg',
} as const;

export const MARQUEE_ITEMS = [
  'AI Cinema',
  'Commercial Direction',
  'Generative Visual Effects',
  'Brand Films',
  'Concept Trailers',
  'Motion Architecture',
  'Color & Sound Finishing',
];

export interface CraftPillar {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string;
  image: string;
  imageAlt: string;
}

export const CRAFT_PILLARS: CraftPillar[] = [
  {
    index: '01.',
    title: 'Concept & Visual Architecture',
    subtitle: 'Pre-production & Look Development',
    description:
      'Every film begins with disciplined visual storytelling—establishing camera grammar, lighting motivation, character continuity, and mood boards before a single frame is rendered.',
    deliverables: 'Treatments · Shot Lists · Style Frames',
    image: STUDIO_ASSETS.craftStoryboard,
    imageAlt: 'Cinema anamorphic lens and director viewfinder resting on dark basalt stone',
  },
  {
    index: '02.',
    title: 'Generative Cinematography',
    subtitle: 'AI Film Direction & Motion Synthesis',
    description:
      'Blending generative video models with custom camera control, lip-sync, and optical consistency to produce cinema-grade commercial spots and worlds impossible on traditional budgets.',
    deliverables: 'Commercials · Product Launch Films · Spec Trailers',
    image: STUDIO_ASSETS.craftGenerative,
    imageAlt: 'Monumental brutalist pavilion reflected in dark obsidian water under golden twilight sky',
  },
  {
    index: '03.',
    title: 'Finishing, Grading & Sound',
    subtitle: 'Editorial Rhythm & Theatrical Polish',
    description:
      'Raw AI clips only become cinema in the edit suite. Every piece receives bespoke rhythmic cutting, 35mm film color grading, upscaling, and immersive spatial sound design.',
    deliverables: '4K Upscaling · Film Emulation · Spatial Audio',
    image: STUDIO_ASSETS.craftGrading,
    imageAlt: 'Minimalist dark cinema color grading suite with reference monitor displaying warm desert frame',
  },
];

export const PROCESS_STEPS = [
  {
    step: '01.',
    title: 'Discovery & Creative Brief',
    detail:
      'We align on campaign objective, target audience, visual references, aspect ratios, and delivery timeline.',
    turnaround: 'Days 1–2',
  },
  {
    step: '02.',
    title: 'Style Frames & Animatic',
    detail:
      'You approve locked keyframe compositions, art direction, and pacing before full motion synthesis begins.',
    turnaround: 'Days 3–5',
  },
  {
    step: '03.',
    title: 'Motion Synthesis & Editorial',
    detail:
      'Iterative generative camera passes, VFX compositing, sound design, and color finishing cut to cinema standards.',
    turnaround: 'Days 6–10',
  },
  {
    step: '04.',
    title: 'Master Delivery',
    detail:
      'Final 4K masters delivered in widescreen 16:9, social 9:16, and clean versions ready for broadcast or web.',
    turnaround: 'Day 12',
  },
];
