import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/men")({
  head: () => ({ meta: [{ title: "Men — Brand Zone" }, { name: "description", content: "Shop men's clothing and streetwear at Brand Zone in Makola, Sri Lanka." }] }),
  component: () => <Outlet />,
});
