export interface PickerOption<T> {
  label: string;
  description?: string;
  value: T;
}

export interface Picker {
  pick<T>(title: string, options: readonly PickerOption<T>[]): Promise<T | undefined>;
}
