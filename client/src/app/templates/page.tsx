"use client";
import { useState } from "react";
import { templateStructure, components } from "@/constants/templates";
import { DndContext } from "@dnd-kit/core";

function page() {
  const [template, setTemplate] = useState(templateStructure);

  return (
    <div className="flex flex-row relativef">
      <div className="flex-1 bg-gray-200 my-6 ms-6 p-5 rounded-xl min-h-screen">
        <DndContext>comvas</DndContext>
      </div>

      <div className="flex-[0.2] relative">
        <ul className="p-4 my-6 ms-5 me-8 bg-gray-400 sticky top-5 rounded-lg">
          {Object.keys(components).map((key) => (
            <li key={key}>{key}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default page;
