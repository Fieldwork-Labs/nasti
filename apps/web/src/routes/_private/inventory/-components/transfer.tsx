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
import { Button } from "@nasti/ui/button"
import { Card } from "@nasti/ui/card"
import { useToast } from "@nasti/ui/hooks"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@nasti/ui/select"
import { Textarea } from "@nasti/ui/textarea"
import { ToastAction } from "@nasti/ui/toast"
import { cn } from "@nasti/ui/utils"
import { useNavigate } from "@tanstack/react-router"
import { ArrowLeft, ShoppingBasket, TriangleAlert, X } from "lucide-react"
import { useMemo, useRef, useState } from "react"

import { ReceivedBatchBadge } from "@/components/transfers/TransferBadges"
import {
  useBagsForAssignment,
  type BagForAssignment,
} from "@/hooks/useBagsForAssignment"
import {
  useSendBagsForTransfer,
  useSubBatchReservations,
  useTransferDirectory,
} from "@/hooks/useTransfers"
import { resolveSendingWeight, type SendingWeight } from "@/lib/sendingWeight"
import useBagBasketStore, { useBasketBags } from "@/store/bagBasketStore"
import useUserStore from "@/store/userStore"
import { TaxonName } from "@nasti/common"

/**
 * Give bags to another organisation, permanently.
 *
 * Built on the send-for-testing page: what is shown is re-read from the
 * server rather than taken from the basket, because a basket can sit open
 * while another request reserves or sends the same bag.
 */
export const TransferPage = () => {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { organisation } = useUserStore()

  // A testing organisation only ever transfers from its Owned view, so that is
  // where leaving this page has to return it.
  const backToInventory = () =>
    navigate({
      to: "/inventory",
      search: organisation?.is_testing_provider ? { view: "owned" } : {},
    })

  const basketBags = useBasketBags()
  const removeBag = useBagBasketStore((state) => state.removeBag)
  const clearBasket = useBagBasketStore((state) => state.clear)
  const enterSelection = useBagBasketStore((state) => state.enterSelection)

  const subBatchIds = useMemo(
    () => basketBags.map((bag) => bag.subBatchId),
    [basketBags],
  )

  const {
    data: bags = [],
    isLoading,
    isSuccess: bagsLoaded,
  } = useBagsForAssignment(subBatchIds)
  const { data: reservations } = useSubBatchReservations()
  const { data: directory = [], isLoading: directoryLoading } =
    useTransferDirectory()
  const sendBags = useSendBagsForTransfer()

  const [recipientOrgId, setRecipientOrgId] = useState("")
  const [notes, setNotes] = useState("")
  // Keyed by sub_batch_id. Absent means "send the whole bag".
  const [sampleWeights, setSampleWeights] = useState<Record<string, string>>({})
  const [confirmOpen, setConfirmOpen] = useState(false)

  // The request ID belongs to one confirmed intent. It is kept with the
  // fingerprint of the inputs it was made for: a retry after an error has the
  // same fingerprint and so reuses it (the server then replays rather than
  // sending twice), while any edit changes the fingerprint and gets a new one.
  const requestRef = useRef<{ fingerprint: string; id: string } | null>(null)

  const rows: Array<{
    bag: BagForAssignment
    sending: SendingWeight
    reservedFor: string | null
  }> = bags.map((bag) => ({
    bag,
    sending: resolveSendingWeight(
      sampleWeights[bag.subBatchId],
      bag.currentWeightGrams,
    ),
    reservedFor: reservations?.get(bag.subBatchId)?.recipient_org_name ?? null,
  }))

  const isBlocked = (row: (typeof rows)[number]) =>
    row.reservedFor !== null || row.bag.alreadyAssigned

  // The server only returns bags that are still held and have seed in them, so
  // one sent for testing, transferred or used up since it was picked is simply
  // missing. Say so, rather than letting the count shrink on its own.
  const loadedIds = new Set(bags.map((bag) => bag.subBatchId))
  const unavailableBags = bagsLoaded
    ? basketBags.filter((bag) => !loadedIds.has(bag.subBatchId))
    : []

  const sendableRows = rows.filter((row) => !isBlocked(row))
  const blockedRows = rows.filter(isBlocked)

  const totalWeight = sendableRows.reduce(
    (sum, row) =>
      sum + (row.sending.kind === "invalid" ? 0 : row.sending.grams),
    0,
  )
  const hasWeightError = sendableRows.some(
    (row) => row.sending.kind === "invalid",
  )

  const linked = directory.filter((org) => org.is_linked)
  const unlinked = directory.filter((org) => !org.is_linked)
  const recipient = directory.find((org) => org.id === recipientOrgId)

  // An unlinked recipient has to accept first, so this sends a request rather
  // than transferring straight away.
  const isRequest = recipient !== undefined && !recipient.is_linked
  const joinsRequest = isRequest && recipient.has_pending_request
  const actionLabel = joinsRequest
    ? "Add to request"
    : isRequest
      ? "Send request"
      : null
  const pendingLabel = isRequest ? "Sending…" : "Transferring…"

  const canSend =
    Boolean(recipient) &&
    sendableRows.length > 0 &&
    !hasWeightError &&
    !isLoading &&
    reservations !== undefined &&
    !sendBags.isPending

  const payloadBags = sendableRows.map(({ bag, sending }) => ({
    sub_batch_id: bag.subBatchId,
    // Only a genuine sample carries a weight; the whole bag is expressed by
    // omitting it.
    ...(sending.kind === "sample"
      ? { sample_weight_grams: sending.grams }
      : {}),
  }))
  const trimmedNotes = notes.trim()

  const handleConfirm = async () => {
    if (!recipient) return

    const fingerprint = JSON.stringify([
      recipient.id,
      payloadBags,
      trimmedNotes,
    ])
    if (requestRef.current?.fingerprint !== fingerprint) {
      requestRef.current = { fingerprint, id: crypto.randomUUID() }
    }

    try {
      const result = await sendBags.mutateAsync({
        recipient_org_id: recipient.id,
        bags: payloadBags,
        notes: trimmedNotes === "" ? null : trimmedNotes,
        request_id: requestRef.current.id,
      })

      const recipientName = result.transfer.recipient_org_name
      toast({
        description:
          result.transfer.status === "completed"
            ? `Transferred ${totalWeight} g to ${recipientName}`
            : `Request sent to ${recipientName}. ${totalWeight} g reserved.`,
        action: (
          <ToastAction
            altText="View transfers"
            onClick={() => navigate({ to: "/settings/transfer-partners" })}
          >
            View
          </ToastAction>
        ),
      })
      // Only the bags that went; skipped ones stay in the basket.
      if (blockedRows.length === 0) {
        clearBasket()
      } else {
        for (const { bag } of sendableRows) removeBag(bag.subBatchId)
      }
      requestRef.current = null
      backToInventory()
    } catch {
      // Shown under the recipient picker from `sendBags.error`. Confirming
      // again reuses the request ID, so a retry can't send twice.
    } finally {
      setConfirmOpen(false)
    }
  }

  if (basketBags.length === 0) {
    return (
      <div className="container mx-auto p-6">
        <Card className="p-8 text-center">
          <ShoppingBasket className="text-muted-foreground mx-auto mb-3 h-10 w-10" />
          <h2 className="mb-4 text-lg font-semibold">Your basket is empty</h2>
          <Button
            onClick={() => {
              enterSelection()
              backToInventory()
            }}
          >
            Choose bags
          </Button>
        </Card>
      </div>
    )
  }

  const bagCountLabel = `${sendableRows.length} bag${sendableRows.length === 1 ? "" : "s"}`

  return (
    <div className="container mx-auto space-y-6 p-4 sm:p-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={backToInventory}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">Transfer bags</h1>
      </div>

      <Card className="overflow-x-auto">
        {isLoading ? (
          <div className="h-24 animate-pulse" />
        ) : (
          // On a phone the bag details fold into the first column, so the
          // weight field and remove button stay on screen.
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-3 py-3 text-left font-semibold sm:px-4">
                  Batch
                </th>
                <th className="hidden px-4 py-3 text-left font-semibold sm:table-cell">
                  Bag
                </th>
                <th className="hidden px-4 py-3 text-right font-semibold sm:table-cell">
                  In bag (g)
                </th>
                <th className="px-3 py-3 text-right font-semibold sm:px-4">
                  Sending (g)
                </th>
                <th className="w-10 px-1 py-3 sm:px-4" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const { bag, sending, reservedFor } = row
                const blocked = isBlocked(row)
                const invalid = !blocked && sending.kind === "invalid"
                const raw = sampleWeights[bag.subBatchId] ?? ""
                const errorId = `sending-error-${bag.subBatchId}`

                return (
                  <tr key={bag.subBatchId} className="border-b align-top">
                    <td className="px-3 py-3 text-sm sm:px-4">
                      <div className="break-all font-mono">
                        {bag.batchCode ?? "—"}
                      </div>
                      {bag.speciesName && (
                        <TaxonName
                          name={bag.speciesName}
                          className="text-muted-foreground block text-xs"
                        />
                      )}
                      <div className="text-muted-foreground text-xs sm:hidden">
                        {[
                          `${bag.currentWeightGrams} g in bag`,
                          bag.containerName,
                          bag.note,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </div>
                      <ReceivedBatchBadge
                        batchId={bag.batchId}
                        className="mt-1"
                      />
                      {blocked && (
                        <div className="mt-1 text-xs text-amber-700 dark:text-amber-400">
                          Skipped:{" "}
                          {reservedFor !== null
                            ? `reserved for ${reservedFor}`
                            : "out for testing"}
                        </div>
                      )}
                    </td>
                    <td className="hidden px-4 py-3 text-sm sm:table-cell">
                      {bag.containerName && <div>{bag.containerName}</div>}
                      {bag.note && (
                        <div className="text-muted-foreground">{bag.note}</div>
                      )}
                      {!bag.containerName && !bag.note && (
                        <div className="text-muted-foreground">Unlabelled</div>
                      )}
                    </td>
                    <td className="hidden px-4 py-3 text-right tabular-nums sm:table-cell">
                      {bag.currentWeightGrams}
                    </td>
                    <td className="px-3 py-3 text-right sm:px-4">
                      <input
                        type="number"
                        inputMode="decimal"
                        aria-label={`Grams to send from ${bag.batchCode ?? "bag"}`}
                        aria-invalid={invalid}
                        aria-describedby={invalid ? errorId : undefined}
                        disabled={blocked}
                        value={raw}
                        placeholder={String(bag.currentWeightGrams)}
                        onChange={(event) =>
                          setSampleWeights((prev) => ({
                            ...prev,
                            [bag.subBatchId]: event.target.value,
                          }))
                        }
                        className={cn(
                          "bg-background w-20 rounded border px-2 py-1 text-right tabular-nums disabled:opacity-50 sm:w-24",
                          invalid && "border-red-600 dark:border-red-400",
                        )}
                      />
                      {invalid && (
                        <p
                          id={errorId}
                          className="mt-1 text-xs text-red-700 dark:text-red-400"
                        >
                          {Number(raw) > bag.currentWeightGrams
                            ? `Max ${bag.currentWeightGrams} g`
                            : "Must be over 0 g"}
                        </p>
                      )}
                    </td>
                    <td className="px-1 py-3 sm:px-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeBag(bag.subBatchId)}
                        title="Remove from basket"
                        aria-label="Remove from basket"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot className="bg-muted/30">
              <tr>
                <td className="px-3 py-3 font-semibold sm:px-4">
                  {bagCountLabel}
                </td>
                <td className="hidden sm:table-cell" />
                <td className="hidden sm:table-cell" />
                <td className="px-3 py-3 text-right font-semibold tabular-nums sm:px-4">
                  {hasWeightError ? "—" : `${totalWeight} g`}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        )}
      </Card>

      {unavailableBags.length > 0 && (
        <div className="flex items-start gap-2 rounded border border-amber-500 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p>No longer available, so not included:</p>
            <ul className="mt-1 space-y-1">
              {unavailableBags.map((bag) => (
                <li key={bag.subBatchId} className="flex items-center gap-2">
                  <span className="font-mono">
                    {bag.batchCode ?? "—"} · {bag.weightGrams} g
                  </span>
                  <button
                    type="button"
                    className="underline"
                    onClick={() => removeBag(bag.subBatchId)}
                  >
                    Dismiss
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <Card className="space-y-4 p-4 sm:p-6">
        <div>
          <label
            htmlFor="transfer-recipient"
            className="mb-1 block text-sm font-medium"
          >
            Recipient organisation
          </label>
          {!directoryLoading && directory.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No organisations are accepting transfers yet.
            </p>
          ) : (
            <Select
              // Empty when the chosen organisation has left the directory.
              value={recipient ? recipient.id : ""}
              onValueChange={(value) => {
                setRecipientOrgId(value)
                sendBags.reset()
              }}
              disabled={directoryLoading}
            >
              <SelectTrigger
                id="transfer-recipient"
                className="w-full max-w-md"
              >
                <SelectValue placeholder="Choose an organisation…" />
              </SelectTrigger>
              <SelectContent>
                {linked.length > 0 && (
                  <SelectGroup>
                    <SelectLabel>Linked</SelectLabel>
                    {linked.map((org) => (
                      <SelectItem key={org.id} value={org.id}>
                        {org.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )}
                {unlinked.length > 0 && (
                  <SelectGroup>
                    <SelectLabel>Not linked yet</SelectLabel>
                    {unlinked.map((org) => (
                      <SelectItem key={org.id} value={org.id}>
                        {org.name}
                        {org.has_pending_request ? " (request pending)" : ""}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )}
              </SelectContent>
            </Select>
          )}
          {isRequest && (
            <p className="mt-2 max-w-md text-sm text-amber-700 dark:text-amber-400">
              {joinsRequest
                ? "Joins your pending request."
                : "Needs their approval."}{" "}
              Bags are reserved until they accept.
            </p>
          )}
          {sendBags.isError && (
            <p
              role="alert"
              className="mt-2 max-w-md text-sm text-red-700 dark:text-red-400"
            >
              {sendBags.error.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="transfer-notes"
            className="mb-1 block text-sm font-medium"
          >
            Notes (optional)
          </label>
          <Textarea
            id="transfer-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Anything the recipient should know"
            className="max-w-md"
          />
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={backToInventory}>
            Keep choosing
          </Button>
          <Button disabled={!canSend} onClick={() => setConfirmOpen(true)}>
            {sendBags.isPending
              ? pendingLabel
              : (actionLabel ?? `Transfer ${bagCountLabel}`)}
          </Button>
        </div>
      </Card>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {joinsRequest
                ? `Add ${totalWeight} g to your request to ${recipient.name}?`
                : isRequest
                  ? `Send ${totalWeight} g to ${recipient.name}?`
                  : `Transfer ${totalWeight} g to ${recipient?.name}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isRequest
                ? `${bagCountLabel} will be reserved until they accept, then it's theirs permanently. You can cancel until then.`
                : `${bagCountLabel}. This is permanent.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault()
                void handleConfirm()
              }}
              disabled={sendBags.isPending}
              // Red only when ownership changes as soon as this is clicked.
              className={cn(
                !isRequest && "bg-red-600 text-white hover:bg-red-700",
              )}
            >
              {sendBags.isPending
                ? pendingLabel
                : (actionLabel ?? "Transfer permanently")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
