export interface Org {
  id: string;
  name: string;
  place: string;
  contact: string;
  owner: string;
  phone: string;
  rate: number;
  deadlineDay: number;
}

export interface Teacher {
  id: string;
  first: string;
  name: string;
  when: string;
  phone: string;
}

export type Lang = "es" | "de" | "en";
export type Theme = "light" | "dark";
export type ViewKind = "day" | "week" | "month";
