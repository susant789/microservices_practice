"use client";
import { useId, useState } from "react";
import { templateStructure, components } from "@/constants/templates";
import { DndContext, useDraggable, useDroppable } from "@dnd-kit/core";
import { LayoutElement, style } from "@/constants/types";

function DraggableComponent({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });
  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="cursor-grab p-2 bg-white rounded mb-2 hover:bg-gray-100"
    >
      {children}
    </li>
  );
}

function DroppableCanvas({
  children,
  containerStyle,
  dropId,
  elementType,
}: {
  children: React.ReactNode;
  containerStyle: style;
  dropId: string;
  elementType: string;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: dropId });
  const style = {
    backgroundColor: isOver ? "#e5e7eb" : "#f3f4f6",
    border: isOver ? "2px dashed #3b82f6" : "1px solid #d1d5db",
    ...containerStyle,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="my-2 p-3 rounded-lg transition-all min-h-[100px]"
    >
      <div className="text-xs text-gray-500 mb-2">Drop in {elementType}</div>
      {children}
    </div>
  );
}

function page() {
  const [template, setTemplate] = useState(templateStructure);

  const generateId = () =>
    `element_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const createNewElement = (type: string): LayoutElement => {
    const id = generateId();
    const baseElement = { id, styles: {} };
    console.log(baseElement);

    switch (type) {
      case "row":
        return {
          ...baseElement,
          children: [],
          type,
          styles: { display: "flex", flexDirection: "row", gap: "10px" },
        };
      case "column":
        return {
          ...baseElement,
          type,
          children: [],
          styles: { display: "flex", flexDirection: "column", flex: "1" },
        };
      case "heading":
        return { ...baseElement, type, content: "New Heading" };
      case "para":
        return { ...baseElement, type, content: "New Paragraph" };
      case "image":
        return {
          ...baseElement,
          type,
          src: "https://via.placeholder.com/300x200",
          alt: "Placeholder",
        };
      case "video":
        return { ...baseElement, type, src: "" };
      default:
        return { ...baseElement, type: "null" };
    }
  };

  const findAndUpdateElement = (
    elements: LayoutElement[],
    targetId: string,
    newElement: LayoutElement,
  ): LayoutElement[] => {
    return elements.map((element) => {
      if (element.id === targetId) {
        return {
          ...element,
          children: [...(element.children || []), newElement],
        };
      }
      if (element.children) {
        return {
          ...element,
          children: findAndUpdateElement(
            element.children,
            targetId,
            newElement,
          ),
        };
      }
      return element;
    });
  };

  const canDrop = (draggedType: string, targetType: string): boolean => {
    if (targetType === "root") return ["row", "column"].includes(draggedType);
    if (targetType === "row")
      return ["column", "heading", "para", "image", "video", "row"].includes(
        draggedType,
      );
    if (targetType === "column")
      return ["heading", "para", "image", "video", "row", "column"].includes(
        draggedType,
      );
    return false;
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (!over) return;

    const draggedType = active.id;
    const [targetType, targetId] = over.id.split("_");

    console.log({ targetType }, { targetId });

    if (!canDrop(draggedType, targetType)) {
      console.log(`Cannot drop ${draggedType} into ${targetType}`);
      return;
    }

    const newElement = createNewElement(draggedType);

    if (targetType === "root") {
      setTemplate((prev) => ({
        ...prev,
        children: [...(prev.children || []), newElement],
      }));
    } else {
      setTemplate((prev) => ({
        ...prev,
        children: findAndUpdateElement(
          prev.children || [],
          targetId,
          newElement,
        ),
      }));
    }
  };

  const recursiveRender = (element: LayoutElement) => {
    switch (element.type) {
      case "row":
        return (
          <DroppableCanvas
            containerStyle={element.styles}
            key={element.id}
            dropId={`row_${element.id}`}
            elementType="row"
          >
            {element.children?.map(recursiveRender)}
          </DroppableCanvas>
        );
      case "column":
        return (
          <DroppableCanvas
            containerStyle={element.styles}
            key={element.id}
            dropId={`column_${element.id}`}
            elementType="column"
          >
            {element.children?.map(recursiveRender)}
          </DroppableCanvas>
        );
      case "heading":
        return (
          <h1
            key={element.id}
            className="text-2xl font-bold p-2 border border-gray-300 rounded"
          >
            {element.content}
          </h1>
        );
      case "para":
        return (
          <p key={element.id} className="p-2 border border-gray-300 rounded">
            {element.content}
          </p>
        );
      case "image":
        return (
          <img
            key={element.id}
            src={element.src}
            alt={element.alt}
            className="max-w-full h-auto border border-gray-300 rounded"
          />
        );
      case "video":
        return (
          <video
            key={element.id}
            src={element.src}
            controls
            className="max-w-full h-auto border border-gray-300 rounded"
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-row relative">
      <DndContext onDragEnd={handleDragEnd}>
        <div className="flex-1 m-5">
          <DroppableCanvas
            containerStyle={{}}
            dropId="root_canvas"
            elementType="canvas (rows only)"
          >
            {template.children?.map(recursiveRender)}
          </DroppableCanvas>
        </div>

        <div className="flex-[0.2] relative">
          <ul className="p-4 my-6 ms-5 me-8 bg-gray-400 sticky top-5 rounded-lg">
            {Object.keys(components).map((key) => (
              <DraggableComponent key={key} id={key}>
                {key}
              </DraggableComponent>
            ))}
          </ul>
        </div>
      </DndContext>
    </div>
  );
}

export default page;
