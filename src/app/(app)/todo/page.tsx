import type { Metadata } from "next";
import { TodoPage } from "@/modules/todo/server";

export const metadata: Metadata = { title: "To do" };

export default function TodoRoute({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <TodoPage searchParams={searchParams} />;
}
