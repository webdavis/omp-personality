import type { UiNode } from "@oh-my-pi/pi-tui/node";
import type { Painter } from "@oh-my-pi/pi-tui/term/paint";

export interface PainterRegistry {
  painterFor(node: UiNode): Painter | undefined;
  defineRolePainter(kind: "status", role: string, painter: Painter): void;
}
