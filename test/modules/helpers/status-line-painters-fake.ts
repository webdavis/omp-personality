import type { UiNode } from "@oh-my-pi/pi-tui/node";
import type { Block, PaintContext, Painter } from "@oh-my-pi/pi-tui/term/paint";
import type { PainterRegistry } from "../../../src/modules/omp-ui/painter-registry.ts";

interface FakeProps {
  role: string;
  text?: string;
  segs?: UiNode[];
}

export function aSegment(role: string, text: string): UiNode {
  return aNode({ role, text });
}

export function aStatusLine(segs: UiNode[]): UiNode {
  return aNode({ role: "omp.status", segs });
}

export function aPaintContext(width: number): PaintContext {
  return { width, paint: (node: UiNode) => ({ rows: [propsOf(node).text ?? ""] }) } as unknown as PaintContext;
}

export class StatusLinePaintersFake implements PainterRegistry {
  private readonly byRole = new Map<string, Painter>([["omp.status", dropTheStatusWhenFull]]);

  painterFor(node: UiNode): Painter | undefined {
    return this.byRole.get(propsOf(node).role);
  }

  defineRolePainter(_kind: "status", role: string, painter: Painter): void {
    this.byRole.set(role, painter);
  }

  draw(statusLine: UiNode, cx: PaintContext): Block {
    return this.byRole.get("omp.status")!(statusLine, cx);
  }
}

function dropTheStatusWhenFull(node: UiNode, cx: PaintContext): Block {
  let shown = (propsOf(node).segs ?? [])
    .map((seg) => ({ seg, text: cx.paint(seg, cx.width).rows[0] ?? "" }))
    .filter(({ text }) => text !== "");
  const width = () => shown.reduce((cells, { text }) => cells + text.length + 1, 0);
  while (width() > cx.width && shown.some(({ seg }) => propsOf(seg).role === "omp.status.status"))
    shown = shown.filter(({ seg }) => propsOf(seg).role !== "omp.status.status");
  return { rows: [shown.map(({ text }) => text).join(" ")] };
}

function aNode(props: FakeProps): UiNode {
  return { kind: props.segs ? "status" : "seg", props: () => props } as unknown as UiNode;
}

function propsOf(node: UiNode): FakeProps {
  return node.props() as FakeProps;
}
