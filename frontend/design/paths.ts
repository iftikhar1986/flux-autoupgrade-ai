import routes from "@/lib/routes.json";
export const paths = [
  "/home",
  ...routes.slice(1),
  "/arabic-offer",
  "/mobile-inspection",
];
export const demoPath = (id: number) =>
  "/demo" + routes[id === 0 ? 15 : id === 57 ? 39 : id === 58 ? 25 : id];
