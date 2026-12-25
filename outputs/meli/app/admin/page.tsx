import { admin, today } from "../../lib/server";
import Panel from "./Panel";
export const metadata = {
  robots: { index: false },
  title: "Administrimi · Meli",
};
export default async function Page() {
  return <Panel signed={await admin()} today={today()} />;
}
