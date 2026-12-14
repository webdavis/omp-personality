import type { ListedPersonality } from "../../../src/command/listed-personality.ts";
import type { PersonalityListing } from "../../../src/command/personality-listing.ts";

export class PersonalityListingStub implements PersonalityListing {
  constructor(private readonly listed: ListedPersonality[]) {}

  list(): ListedPersonality[] {
    return this.listed;
  }
}
