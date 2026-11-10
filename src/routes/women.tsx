import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/women")({
  head: () => ({ meta: [{ title: "Women — Brand Zone" }] }),
  component: () => <Outlet />,
});
