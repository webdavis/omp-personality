import type { PickerEntry } from "./picker-entry.ts";
import type { PickerMenu } from "./picker-menu.ts";
import type { PickerRows } from "./picker-rows.ts";

const PLACE = { project: "in this project", user: "in your personalities", shipped: "shipped" };

export class PickerRowsPresenter implements PickerRows {
  menuOf(entries: PickerEntry[], inUse: string | undefined): PickerMenu {
    const inUseRow = entries.findIndex(({ name }) => name === inUse);
    return {
      start: inUseRow === -1 ? entries.length : inUseRow,
      title: "omp-personality: choose a personality for this session",
      rows: [
        ...entries.map(({ name, description, place }) => ({
          label: name === inUse ? `${name} (in use)` : name,
          description: description === undefined ? PLACE[place] : `${description} · ${PLACE[place]}`,
          pick: { choose: name },
        })),
        {
          label: inUse === undefined ? "omp's own personality (in use)" : "omp's own personality",
          description: "turn the personality off",
          pick: { off: true },
        },
      ],
    };
  }
}
