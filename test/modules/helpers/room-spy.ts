import type { OfferedChips } from "../../../src/modules/omp-ui/offered-chips.ts";
import type { Room } from "../../../src/modules/omp-ui/room.ts";

export class RoomSpy implements Room {
  readonly messages: ("watch" | "stopWatching")[] = [];
  private offered: () => OfferedChips | undefined = () => undefined;
  private onLayout: (fits: readonly boolean[]) => void = () => {};

  watch(offered: () => OfferedChips | undefined, onLayout: (fits: readonly boolean[]) => void): void {
    this.messages.push("watch");
    this.offered = offered;
    this.onLayout = onLayout;
  }

  stopWatching(): void {
    this.messages.push("stopWatching");
  }

  offeredChips(): OfferedChips | undefined {
    return this.offered();
  }

  layOut(fits: readonly boolean[]): void {
    this.onLayout(fits);
  }
}
