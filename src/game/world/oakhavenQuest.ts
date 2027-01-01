import { OakhavenProgress } from '../types';

export interface OakhavenObjective {
  title: string;
  detail: string;
  complete: boolean;
}

export function getOakhavenObjective(progress: OakhavenProgress): OakhavenObjective {
  if (!progress.elderMaraMet) {
    return {
      title: 'Find Elder Mara',
      detail: 'Follow the winding lane toward the old bell tower.',
      complete: false,
    };
  }
  if (!progress.oldBellRung) {
    return {
      title: 'Ring the old bell',
      detail: 'Walk up to the hilltop tower and ring its sleeping bell.',
      complete: false,
    };
  }
  return {
    title: 'A morning returned',
    detail: 'The valley has heard its bell again. Your first journey is complete.',
    complete: true,
  };
}

export function canRingOakhavenBell(progress: OakhavenProgress): boolean {
  return progress.elderMaraMet && !progress.oldBellRung;
}