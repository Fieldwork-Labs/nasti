import { requireAdmin, requirePermission } from "@/utils/permissions"
import { Outlet, createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_private/settings")({
  beforeLoad: ({ context, location }) => {
    // The transfers page is shared with inventory Members, who can send and so
    // must be able to see and cancel what is pending. The rest is Admin only.
    if (location.pathname === "/settings/transfer-partners") {
      requirePermission(context, "inventory")
      return
    }
    requireAdmin(context)
  },
  component: () => <Outlet />,
})
