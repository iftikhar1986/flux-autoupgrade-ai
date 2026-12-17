
import { paths } from "@/design/paths";
import titles from "@/design/titles.json";
import styles from "@/design/styles.json";
import TopBar from "@/design/TopBar";
import Rail from "@/design/Rail";
import Symbols from "@/design/Symbols";
import Controller from "@/design/controller";
import { notFound } from "next/navigation";
export const dynamicParams = false;
export function generateStaticParams() {
  return paths.map((p) => ({ screen: p.slice(1) }));
}
type Props = { params: Promise<{ screen: string }> };
export async function generateMetadata({ params }: Props) {
  return {
    title:
      titles[paths.indexOf("/" + (await params).screen)] +
      " | FLUX AutoUpgrade AI",
  };
}
export default async function Page({ params }: Props) {
  const id = paths.indexOf("/" + (await params).screen);
  if (id < 0) notFound();

  const Screen = (
    await import("@/design/screens/UI" + String(id).padStart(2, "0") + ".tsx")
  ).default;
  return (
    <>
      <style>{styles[id === 1 ? 1 : 0]}</style>
      {id === 1 ? (
        <Screen />
      ) : (
        <>
          <Symbols />
          <Controller key={id} id={id}>
            {id !== 57 && <TopBar />}
            {id >= 2 && id <= 56 ? (
              <div className="shell">
                <Rail />
                <div className="work">
                  <Screen />
                </div>
              </div>
            ) : (
              <Screen />
            )}
          </Controller>
        </>
      )}
    </>
  );
}
