export type ElementType =
  | "root"
  | "row"
  | "column"
  | "para"
  | "image"
  | "heading"
  | "video"
  | "null";

export type style = { [key: string]: string };

export type LayoutElement = {
  id: string;
  type: ElementType;
  children?: LayoutElement[];
  styles: style;
  content?: string;
  alt?: string;
  src?: string;
};
