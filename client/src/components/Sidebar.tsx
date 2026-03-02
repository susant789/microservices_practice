import React from "react";
import { routeitem, routes } from "@/constants/routes";
import Link from "next/link";

function Sidebar() {
  return (
    <div className="flex-[0.2] bg-indigo-400">
      <h1>DigiSign</h1>
      {Object.entries(routes).map(([key, route]: [string, routeitem]) => (
        <ul key={key}>
          <li className="px-3 py-0.5 bg-indigo-300 text-center mx-3 my-1 rounded-xl">
            <Link href={route.path}>{route.name}</Link>
          </li>
        </ul>
      ))}
    </div>
  );
}

export default Sidebar;
