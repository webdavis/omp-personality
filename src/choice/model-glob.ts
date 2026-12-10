export function matchesModel(glob: string, model: string): boolean {
  const pattern = glob
    .split("*")
    .map((literal) => literal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${pattern}$`).test(model);
}
