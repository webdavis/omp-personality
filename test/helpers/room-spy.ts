import type { OfferedChips, Room } from "../../src/status/room.ts";

export class RoomSpy implements Room {
  messages: "watch"[] = [];
  private offered: () => OfferedChips | undefined = () => undefined;
  private onLayout: (fits: readonly boolean[]) => void = () => {};

  watch(offered: () => OfferedChips | undefined, onLayout: (fits: readonly boolean[]) => void): void {
    this.messages.push("watch");
    this.offered = offered;
    this.onLayout = onLayout;
  }

  offeredChips(): OfferedChips | undefined {
    return this.offered();
  }

  layOut(fits: readonly boolean[]): void {
    this.onLayout(fits);
  }
}
