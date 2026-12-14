import type { ListedPersonality } from "../../../src/modules/command/listed-personality.ts";
import type { PersonalityListing } from "../../../src/modules/command/personality-listing.ts";

export class PersonalityListingStub implements PersonalityListing {
  constructor(private readonly listed: ListedPersonality[]) {}

  list(): ListedPersonality[] {
    return this.listed;
  }
}
