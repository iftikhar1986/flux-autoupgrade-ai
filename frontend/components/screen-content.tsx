import parse, {
  Element,
  attributesToProps,
  domToReact,
  type DOMNode,
  type HTMLReactParserOptions,
} from "html-react-parser";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
  TableCell,
  TableHead,
} from "./ui/table";

// Adapt the existing screen templates into React elements, preserving field IDs for the workflow engine.
const tables = {
  table: Table,
  thead: TableHeader,
  tbody: TableBody,
  tr: TableRow,
  td: TableCell,
  th: TableHead,
};
const options: HTMLReactParserOptions = {
  replace(node) {
    if (!(node instanceof Element)) return;
    const props = attributesToProps(node.attribs, node.name);
    const children = () => domToReact(node.children as DOMNode[], options);
    if (node.name === "input") return <Input {...props} />;
    if (node.name === "textarea")
      return (
        <Textarea
          {...props}
          defaultValue={node.children
            .map((n) => ("data" in n ? n.data : ""))
            .join("")}
        />
      );
    if (node.name === "button") return <Button {...props}>{children()}</Button>;
    if (
      node.name === "section" &&
      node.attribs.class?.split(" ").includes("card")
    )
      return <Card {...props}>{children()}</Card>;
    if (Object.hasOwn(tables, node.name)) {
      const Component = tables[node.name as keyof typeof tables];
      return <Component {...props}>{children()}</Component>;
    }
    if (node.name === "select") {
      const items = node.children.filter(
        (n): n is Element => n instanceof Element && n.name === "option",
      );
      const selected = items.find((x) => "selected" in x.attribs);
      const value = (n: Element) =>
        n.attribs.value ??
        n.children.map((x) => ("data" in x ? x.data : "")).join("");
      return (
        <select
          {...props}
          defaultValue={selected ? value(selected) : undefined}
        >
          {items.map((o, i) => {
            const { selected, ...attrs } = attributesToProps(o.attribs);
            return (
              <option {...attrs} key={i}>
                {domToReact(o.children as DOMNode[], options)}
              </option>
            );
          })}
        </select>
      );
    }
  },
};
export function ScreenContent({ markup }: { markup: string }) {
  return <>{parse(markup, options)}</>;
}
