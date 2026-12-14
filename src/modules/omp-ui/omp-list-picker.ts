import type { Picked, Picker } from "../command/picker.ts";
import type { OmpContext } from "../omp-context/omp-context.ts";
import type { PickerMenu } from "../presentation/picker-menu.ts";

export class OmpListPicker implements Picker {
  constructor(private readonly context: OmpContext) {}

  async pick({ title, rows }: PickerMenu): Promise<Picked> {
    if (!this.context.current().hasUI) return "no screen";
    const label = await this.context.current().ui.select(
      title,
      rows.map(({ label, description }) => ({ label, description })),
    );
    return rows.find((row) => row.label === label)?.pick ?? "cancelled";
  }
}
