export function matchesModel(glob: string, model: string): boolean {
  return new RegExp(`^${glob.replaceAll("*", ".*")}$`).test(model);
}
