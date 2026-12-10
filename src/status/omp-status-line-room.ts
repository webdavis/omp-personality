import type { UiNode } from "@oh-my-pi/pi-tui/node";
import type { Painter } from "@oh-my-pi/pi-tui/term/paint";
import type { OfferedChips, Room } from "./room.ts";

const STATUS_LINE_ROLES = ["omp.status", "omp.status.top"];

export interface PainterRegistry {
  painterFor(node: UiNode): Painter | undefined;
  defineRolePainter(kind: "status", role: string, painter: Painter): void;
}

export class OmpStatusLineRoom implements Room {
  constructor(
    private readonly painters: PainterRegistry,
    private readonly afterPaint: (task: () => void) => void = queueMicrotask,
  ) {}

  watch(_offered: () => OfferedChips | undefined, _onLayout: (fits: readonly boolean[]) => void): void {
    for (const role of STATUS_LINE_ROLES) {
      const draw = this.painters.painterFor(aStatusLineNode(role));
      if (!draw) continue;
      this.painters.defineRolePainter("status", role, (node, cx) => draw(node, cx));
    }
  }
}

function aStatusLineNode(role: string): UiNode {
  return { kind: "status", props: () => ({ role }) } as unknown as UiNode;
}
