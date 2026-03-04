import { LayoutElement } from "./types";

export const templateStructure: LayoutElement = {
  id: "1",
  type: "root",
  styles: {},
  children: [
    // {
    //   id: "2",
    //   type: "row",
    //   styles: { width: "100%", minHeight: "10%" },
    //   children: [
    //     {
    //       id: "3",
    //       type: "heading",
    //       styles: {},
    //       content: "Hii its the header1",
    //     },
    //   ],
    // },
    // {
    //   id: "5",
    //   type: "row",
    //   styles: { maxWidth: "100%", minHeight: "10%" },
    //   children: [
    //     {
    //       id: "6",
    //       type: "heading",
    //       styles: {},
    //       content: "Hii its the header2",
    //     },
    //   ],
    // },
  ],
};

export const components = {
  row: {
    type: "row",
    styles: { width: "100%", minHeight: "10%" },
    children: [],
  },
  column: {
    type: "column",
    styles: { minwidth: "10%", minheight: "10%" },
    children: [],
  },
  heading: {
    type: "heading",
    styles: [],
    content: "",
  },
  paragraph: {
    type: "para",
    styles: {},
    content: "",
  },
  image: {
    type: "image",
    styles: {},
    src: "",
    alt: "",
  },
  video: {
    type: "video",
    styles: {},
    src: "",
    alt: "",
  },
};
