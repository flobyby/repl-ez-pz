declare module '@strudel/web' {
  interface Pattern {
    sound(name: string): Pattern;
    release(seconds: number): Pattern;
    gain(amount: number): Pattern;
    attack(seconds: number): Pattern;
    lpf(frequency: number): Pattern;
    room(amount: number): Pattern;
    play(): Pattern;
  }

  export function initStrudel(): Promise<unknown>;
  export function note(pattern: string): Pattern;
  export function s(pattern: string): Pattern;
  export function stack(...patterns: Pattern[]): Pattern;
}
