import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/men")({
  head: () => ({ meta: [{ title: "Men — Brand Zone" }, { name: "description", content: "Shop Men at Brand Zone, Gonawala." }] }),
  component: () => <Outlet />,
});
