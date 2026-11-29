import { getThemePalette, normalizeThemeId } from '../config/presets';
import type { EventConfig, LayoutVariant } from '../types/event';
import { FoiledSealAndCeylonExperience } from './experiences/FoiledSealAndCeylonExperience';
import { InteractiveNoveltyExperience } from './experiences/InteractiveNoveltyExperience';
import { MandalaAndChapelExperience } from './experiences/MandalaAndChapelExperience';
import { MandapamAndWatercolorExperience } from './experiences/MandapamAndWatercolorExperience';
import { SkyAndDriveExperience } from './experiences/SkyAndDriveExperience';
import { StorybookHearthExperience } from './experiences/StorybookHearthExperience';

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
  const themeId = normalizeThemeId(config.themeId);
  const palette = getThemePalette(themeId);
  const layout: LayoutVariant = config.layoutVariant ?? palette.layoutVariant;

  switch (layout) {
    case 'storybook-hearth':
      return <StorybookHearthExperience config={config} guestName={guestName} slug={slug} />;

    case 'mandala-bilingual':
    case 'chapel-rose':
      return (
        <MandalaAndChapelExperience
          config={config}
          guestName={guestName}
          slug={slug}
          variant={layout}
        />
      );

    case 'foiled-seal-atelier':
    case 'ceylon-monarch':
      return (
        <FoiledSealAndCeylonExperience
          config={config}
          guestName={guestName}
          slug={slug}
          variant={layout}
        />
      );

    case 'mandapam-kovil':
    case 'watercolor-editorial':
      return (
        <MandapamAndWatercolorExperience
          config={config}
          guestName={guestName}
          slug={slug}
          variant={layout}
        />
      );

    case 'sky-shangrila':
    case 'palm-drive':
    case 'wings-of-honour':
      return (
        <SkyAndDriveExperience
          config={config}
          guestName={guestName}
          slug={slug}
          variant={layout}
        />
      );

    case 'lucky-slot':
    case 'seat-companion':
    case 'confetti-birthday':
    case 'noir-photobooth':
    case 'colombo-popup':
      return (
        <InteractiveNoveltyExperience
          config={config}
          guestName={guestName}
          slug={slug}
          variant={layout}
        />
      );

    default:
      return <StorybookHearthExperience config={config} guestName={guestName} slug={slug} />;
  }
}
