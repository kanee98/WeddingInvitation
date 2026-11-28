import type { EventConfig } from '../types/event';
import { KANDYAN_WEDDING_PRESET } from './presets';

/**
 * ============================================================================
 * PRIMARY INVITATION CONFIGURATION
 * ============================================================================
 * Currently configured for a Sri Lankan Udarata (Kandyan) Royal Wedding.
 * Visit `/#/studio` in your browser to customize names, Nakath times, venue,
 * photos, Google Sheets RSVP sync, or switch between Kandyan Royal Wedding,
 * Western Wedding, and Milestone Birthday presets.
 */
export const eventConfig: EventConfig = {
  ...KANDYAN_WEDDING_PRESET,
};
