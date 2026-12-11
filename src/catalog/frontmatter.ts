export type Frontmatter = (markdown: string) => { fields: Record<string, unknown>; body: string };
