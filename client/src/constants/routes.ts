export type routeitem = {
  name: string;
  path: string;
};

interface Routes {
  [key: string]: routeitem;
}

export const routes: Routes = {
  templates: {
    name: "Templates",
    path: "/templates",
  },
};

export default routes;
