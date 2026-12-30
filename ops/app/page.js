import { getStore } from "@/lib/server";
import { pinRequired } from "@/lib/auth";
import Login from "./Login";

export const dynamic = "force-dynamic";

export default function Home() {
  const st = getStore();
  return <Login staff={st.staffList()} tables={st.tableList()} needPin={pinRequired()} />;
}
