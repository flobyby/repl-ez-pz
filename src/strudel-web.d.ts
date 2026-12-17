declare module '@strudel/web' {
  interface Pattern {
    slow(factor: number): Pattern;
    restartJoin(): Pattern;
    cps(cyclesPerSecond: number): Pattern;
    sound(name: string): Pattern;
    release(seconds: number): Pattern;
    gain(amount: number): Pattern;
    attack(seconds: number): Pattern;
    lpf(frequency: number): Pattern;
    room(amount: number): Pattern;
    play(): Pattern;
    filterWhen(test: (time: { valueOf(): number }) => boolean): Pattern;
  }

  export interface InitStrudelOptions {
    prebake?(): unknown;
  }

  export interface StrudelEngine {
    setCps(cyclesPerSecond: number): void;
    setPattern(pattern: Pattern, autostart?: boolean): Promise<unknown>;
    stop(): void;
    scheduler: { now(): number; started: boolean };
  }

  export function renderPatternAudio(
    pattern: Pattern,
    cps: number,
    begin: number,
    end: number,
    sampleRate: number,
    maxPolyphony: number,
    multiChannelOrbits: boolean,
    downloadName?: string,
  ): Promise<void>;

  export function initStrudel(
    options?: InitStrudelOptions,
  ): Promise<StrudelEngine>;
  export function hush(): void;
  export function resetGlobalEffects(): void;
  export function note(pattern: string): Pattern;
  export function soundAlias(original: string, alias: string): void;
  export function samples(source: string): unknown;
  export function s(pattern: string): Pattern;
  export function stack(...patterns: Pattern[]): Pattern;
  export function pure(value: Pattern): Pattern;
  export function timeCat(...sections: [number, Pattern][]): Pattern;
}
