import { THEME_PALETTES } from '../config/presets';
import type { EventConfig, LayoutVariant } from '../types/event';
import { DetailsSection } from './DetailsSection';
import { GallerySection } from './GallerySection';
import { HeroSection } from './HeroSection';
import { RsvpSection } from './RsvpSection';
import { ScheduleSection } from './ScheduleSection';
import { StorySection } from './StorySection';
import { VenueSection } from './VenueSection';
import { AirForceSabreExperience } from './experiences/AirForceSabreExperience';
import { AtelierBentoExperience } from './experiences/AtelierBentoExperience';
import { MuhurthamStoryExperience } from './experiences/MuhurthamStoryExperience';
import { VogueSplitExperience } from './experiences/VogueSplitExperience';

interface InvitationExperienceRouterProps {
  config: EventConfig;
  guestName: string;
  slug: string;
}

export function InvitationExperienceRouter({
  config,
  guestName,
  slug,
}: InvitationExperienceRouterProps) {
  const palette = THEME_PALETTES[config.themeId] ?? THEME_PALETTES['ivory-gold'];
  const layout: LayoutVariant =
    config.layoutVariant ?? palette.layoutVariant ?? 'classic-editorial';

  // 1. Air Force Service Ceremonial Arch-of-Sabres & Command Bento Experience
  if (config.themeId === 'airforce-sabre' || layout === 'airforce-mess') {
    return <AirForceSabreExperience config={config} guestName={guestName} slug={slug} />;
  }

  // 2. Multi-Scene Illustrated Temple Story-Scroll Deck (Muhurtham & Sacred Lotus Mandala)
  if (
    layout === 'heritage-mural' ||
    config.themeId === 'muhurtham' ||
    (config.themeId === 'lotus-mandala' && layout === 'lotus-mandala')
  ) {
    return <MuhurthamStoryExperience config={config} guestName={guestName} slug={slug} />;
  }

  // 3. 3D Letterpress Keepsake + Polaroid Parallax + Botanical Bento Atelier
  if (
    layout === 'beeralu-letterpress' ||
    config.themeId === 'beeralu-frame' ||
    config.themeId === 'golden-peony' ||
    config.themeId === 'rose-velvet' ||
    config.themeId === 'sage-estate' ||
    config.themeId === 'plum-orchid' ||
    config.themeId === 'champagne-olive' ||
    config.themeId === 'sapphire-mint'
  ) {
    return <AtelierBentoExperience config={config} guestName={guestName} slug={slug} />;
  }

  // 4. High-Fashion Split-Screen Sticky Lookbook + 35mm Filmstrip (Vogue Editorial & Royal Galas)
  if (
    layout === 'cathedral-arch' ||
    layout === 'royal-split' ||
    layout === 'velvet-curtain' ||
    config.themeId === 'monochrome-minimal' ||
    config.themeId === 'emerald-peacock' ||
    config.themeId === 'midnight-noir' ||
    config.themeId === 'midnight-sapphire' ||
    config.themeId === 'royal-burgundy' ||
    config.themeId === 'terracotta-ivory'
  ) {
    return <VogueSplitExperience config={config} guestName={guestName} slug={slug} />;
  }

  // 5. Signature Classic Full-Bleed Parallax Suite (Udarata Crimson & Sovereign Gold, Ivory Gold, Birthday Soirée)
  return (
    <>
      <HeroSection config={config} guestName={guestName} />
      <StorySection config={config} />
      <ScheduleSection config={config} />
      <VenueSection config={config} />
      <GallerySection config={config} />
      <DetailsSection config={config} />
      <RsvpSection config={config} guestName={guestName} slug={slug} />
    </>
  );
}
