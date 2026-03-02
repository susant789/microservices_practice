import { LayoutElement } from "./types";

export const templateStructure: LayoutElement = {
  id: "1",
  type: "row",
  styles: [],
  children: [
    {
      id: "2",
      type: "column",
      styles: [],
      children: [
        {
          id: "3",
          type: "heading",
          styles: [],
          content: "",
        },
      ],
    },
    {
      id: "5",
      type: "column",
      styles: [],
      children: [
        {
          id: "6",
          type: "image",
          styles: [],
          alt: "",
          src: "",
        },
      ],
    },
  ],
};

export const components = {
  row: {
    type: "row",
    styles: [],
    children: [],
  },
  column: {
    type: "column",
    styles: [],
    children: [],
  },
  heading: {
    type: "heading",
    styles: [],
    content: "",
  },
  paragraph: {
    type: "paragraph",
    styles: [],
    content: "",
  },
  image: {
    type: "image",
    styles: [],
    src: "",
    alt: "",
  },
  video: {
    type: "video",
    styles: [],
    src: "",
    alt: "",
  },
};
