import routes from "@/lib/routes.json";
import Portal from "@/components/portal";
export const dynamicParams = false;
export function generateStaticParams() {
  return routes.slice(1).map((path) => ({ screen: path.slice(1) }));
}
export default function Page() {
  return <Portal />;
}
