import type { UiNode } from "@oh-my-pi/pi-tui/node";
import type { Block, PaintContext, Painter } from "@oh-my-pi/pi-tui/term/paint";
import { visibleWidth } from "@oh-my-pi/pi-tui/text/width";
import type { AfterPaint } from "./after-paint.ts";
import type { OfferedChips } from "./offered-chips.ts";
import type { PainterRegistry } from "./painter-registry.ts";
import type { Room } from "./room.ts";

const STATUS_LINE_ROLES = ["omp.status", "omp.status.top"];
const STATUS_SEGMENT_ROLE = "omp.status.status";

type StatusRowOf = (shownRow: string) => string | undefined;

export class OmpStatusLineRoom implements Room {
  private readonly wrapped = new Map<string, { omps: Painter; ours: Painter }>();

  constructor(
    private readonly painters: PainterRegistry,
    private readonly afterPaint: AfterPaint,
  ) {}

  watch(offered: () => OfferedChips | undefined, onLayout: (fits: readonly boolean[]) => void): void {
    let reported = "";
    for (const role of STATUS_LINE_ROLES) {
      const draw = this.painters.painterFor(aStatusLineNode(role));
      if (!draw) continue;
      const ours: Painter = (node, cx) => {
        const chips = offered();
        const fits = chips && fitsOf(chips, (statusRowOf) => draw(node, withStatusRow(cx, statusRowOf)));
        const report = JSON.stringify(fits);
        if (fits && report !== reported) {
          reported = report;
          this.afterPaint.run(() => onLayout(fits));
        }
        return draw(node, cx);
      };
      this.wrapped.set(role, { omps: draw, ours });
      this.painters.defineRolePainter("status", role, ours);
    }
  }

  stopWatching(): void {
    for (const [role, { omps, ours }] of this.wrapped)
      if (this.painters.painterFor(aStatusLineNode(role)) === ours)
        this.painters.defineRolePainter("status", role, omps);
    this.wrapped.clear();
  }
}

function fitsOf({ shown, chips }: OfferedChips, drawWith: (statusRowOf: StatusRowOf) => Block): boolean[] | undefined {
  let hasStatusSegment = false;
  const without = rowsOf(
    drawWith(() => {
      hasStatusSegment = true;
      return undefined;
    }),
  );
  if (!hasStatusSegment) return undefined;
  return chips.map((chip) => {
    const cellsOf = (shownRow: string) => visibleWidth(shownRow) - visibleWidth(shown) + visibleWidth(chip);
    return rowsOf(drawWith((shownRow) => " ".repeat(Math.max(1, cellsOf(shownRow))))) !== without;
  });
}

function withStatusRow(cx: PaintContext, statusRowOf: StatusRowOf): PaintContext {
  return Object.create(cx, {
    paint: {
      value: (node: UiNode, width: number, height?: number): Block => {
        const block = cx.paint(node, width, height);
        if (roleOf(node) !== STATUS_SEGMENT_ROLE) return block;
        const row = statusRowOf(block.rows[0] ?? "");
        return { rows: row === undefined ? [] : [row] };
      },
    },
  });
}

function aStatusLineNode(role: string): UiNode {
  return { kind: "status", props: () => ({ role }) } as unknown as UiNode;
}

function roleOf(node: UiNode): string | undefined {
  return (node.props() as { role?: string }).role;
}

function rowsOf(block: Block): string {
  return block.rows.join("\n");
}
