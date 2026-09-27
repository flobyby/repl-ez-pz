import {
  createTrack,
  type Track,
  type TrackOptions,
} from '../../tracks/lib/track.js';

export type Instrument = 'bass' | 'guitar' | 'piano';
export type InstrumentOptions = Omit<TrackOptions, 'name' | 'instrument'> & {
  readonly name?: string;
};

/** Instrument names describe musical roles; audio presets live at the edge. */
function instrumentTrack(
  instrument: Instrument,
  options: InstrumentOptions,
): Track {
  return createTrack({
    gain: 0.3,
    ...options,
    name: options.name ?? instrument,
    instrument,
  });
}

export function bass(options: InstrumentOptions): Track {
  return instrumentTrack('bass', options);
}
export function guitar(options: InstrumentOptions): Track {
  return instrumentTrack('guitar', options);
}
export function piano(options: InstrumentOptions): Track {
  return instrumentTrack('piano', options);
}
