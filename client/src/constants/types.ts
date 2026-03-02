export type ElementType = "row" | "column" | "text" | "image" | "heading";

export type style = { [key: string]: string };

export type LayoutElement = {
  id: string;
  type: ElementType;
  children?: LayoutElement[];
  styles: style[];
  content?: string;
  alt?: string;
  src?: string;
};
