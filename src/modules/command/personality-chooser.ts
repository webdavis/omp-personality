export interface PersonalityChooser {
  choose(name: string): Promise<boolean>;
}
