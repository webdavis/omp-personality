export interface PickerOption {
  label: string;
  description?: string;
}

export interface Picker {
  pick(title: string, options: readonly PickerOption[]): Promise<string | undefined>;
}
