const FENCE = /^ {0,3}(`{3,}|~{3,})/;

export function wordsIn(reply: string): number {
  return proseOf(reply).split(/\s+/).filter(Boolean).length;
}

function proseOf(reply: string): string {
  const prose: string[] = [];
  let fence: string | undefined;
  for (const line of reply.split("\n")) {
    const marker = FENCE.exec(line)?.[1];
    if (fence === undefined) {
      if (marker) fence = marker;
      else prose.push(line);
    } else if (marker?.[0] === fence[0] && marker.length >= fence.length) {
      fence = undefined;
    }
  }
  return prose.join("\n");
}
