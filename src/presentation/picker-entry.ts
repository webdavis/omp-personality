export interface PickerEntry {
  name: string;
  description: string | undefined;
  place: "project" | "user" | "shipped";
}
