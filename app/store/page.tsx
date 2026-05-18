import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import StoreClient from "./StoreClient";

export default async function StorePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id;
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });

  return <StoreClient ppBalance={user.ppBalance} />;
}
