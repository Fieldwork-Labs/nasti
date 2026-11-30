import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@nasti/ui/alert-dialog"
import { useToast } from "@nasti/ui/hooks"
import { Switch } from "@nasti/ui/switch"
import { useState } from "react"

import {
  useSetAcceptsTransfers,
  useTransferLinkRequests,
} from "@/hooks/useTransfers"
import useUserStore from "@/store/userStore"

/**
 * Admin opt-in to the transfer directory. Turning it off cancels other
 * organisations' pending transfers to us, so that direction asks first when
 * anything is pending.
 */
export const AcceptTransfersSetting = () => {
  const { organisation } = useUserStore()
  const { toast } = useToast()
  const setAccepts = useSetAcceptsTransfers()
  const { data: requests } = useTransferLinkRequests()
  const [confirmingOff, setConfirmingOff] = useState(false)

  const pendingCount = requests?.incoming_request_count ?? 0

  const apply = async (accepts: boolean) => {
    try {
      const result = await setAccepts.mutateAsync(accepts)
      const closed =
        result.cancelled_request_ids.length +
        result.cancelled_transfer_ids.length
      toast({
        description: accepts
          ? "Seed transfers turned on"
          : closed > 0
            ? "Seed transfers turned off and pending requests closed"
            : "Seed transfers turned off",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        description:
          error instanceof Error
            ? error.message
            : "Failed to update transfer setting",
      })
    }
  }

  const handleChange = (accepts: boolean) => {
    if (!accepts && pendingCount > 0) {
      setConfirmingOff(true)
      return
    }
    void apply(accepts)
  }

  return (
    <div className="flex items-start justify-between gap-4 rounded-md border p-3">
      <div className="flex flex-col gap-1">
        <label htmlFor="accepts-transfers" className="font-medium">
          Accept seed transfers
        </label>
        <p className="text-muted-foreground text-sm">Saves immediately</p>
      </div>
      <Switch
        id="accepts-transfers"
        checked={organisation?.accepts_transfers ?? false}
        disabled={setAccepts.isPending}
        onCheckedChange={handleChange}
      />
      <AlertDialog open={confirmingOff} onOpenChange={setConfirmingOff}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Stop accepting transfers?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingCount === 1
                ? "1 pending request will be closed and its bags released to the sender."
                : `${pendingCount} pending requests will be closed and their bags released to the senders.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep accepting</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void apply(false)}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Turn off and close requests
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
