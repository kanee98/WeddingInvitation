import type { EventConfig } from '../types/event';
import { WEDDING_PRESET } from './presets';

/**
 * ============================================================================
 * PRIMARY INVITATION CONFIGURATION
 * ============================================================================
 * Edit this file directly — or open the in-browser "Customize" studio button
 * to edit visually, switch between Wedding & Birthday modes, upload photos,
 * and export an updated `event.ts` file to paste right here.
 *
 * To start with the Birthday preset by default, change `WEDDING_PRESET` below
 * to `BIRTHDAY_PRESET` imported from `./presets`.
 */
export const eventConfig: EventConfig = {
  ...WEDDING_PRESET,
};

