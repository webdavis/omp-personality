export function reminderOf({ reminder }: Record<string, unknown>): string | undefined {
  if (reminder === undefined || (typeof reminder === "string" && !/[\r\n]/.test(reminder))) return reminder;
  throw new Error("reminder must be one line of text");
}

export function descriptionOf({ description }: Record<string, unknown>): string | undefined {
  if (description === undefined || typeof description === "string") return description;
  throw new Error("description must be text");
}

export function modelsOf({ models }: Record<string, unknown>): string[] | undefined {
  if (models === undefined) return undefined;
  if (Array.isArray(models) && models.every((model) => typeof model === "string")) return models;
  throw new Error("models must be a list of model ids");
}
