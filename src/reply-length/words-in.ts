const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/;

export function wordsIn(text: string): number {
  return proseOf(text).split(/\s+/).filter(Boolean).length;
}

function proseOf(reply: string): string {
  const prose: string[] = [];
  let fence: string | undefined;
  for (const line of reply.split("\n")) {
    const [, marker, rest = ""] = FENCE.exec(line) ?? [];
    if (fence === undefined) {
      if (marker) fence = marker;
      else prose.push(line);
    } else if (marker?.[0] === fence[0] && marker.length >= fence.length && rest.trim() === "") {
      fence = undefined;
    }
  }
  return prose.join("\n");
}
