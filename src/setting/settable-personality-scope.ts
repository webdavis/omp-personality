export interface SettablePersonalityScope {
  set(name: string): Promise<boolean>;
}
