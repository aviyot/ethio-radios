import { redirect } from "next/navigation";

import { radioSrcs } from "./data/radio_list";

export default function Home() {
  redirect(`/${radioSrcs[0].id}`);
}
