import {
  useCancelOwnershipTransfer,
  useIncomingTransferNotes,
  useRespondTransferLinkRequest,
  useTransferHistory,
  useTransferLinkRequests,
  type IncomingTransferRequest,
  type OutgoingTransfer,
  type TransferHistoryEntry,
  type TransferLinkRequests,
} from "@/hooks/useTransfers"
import useUserStore from "@/store/userStore"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@nasti/ui/alert-dialog"
import { Badge } from "@nasti/ui/badge"
import { Button } from "@nasti/ui/button"
import { Card } from "@nasti/ui/card"
import { useToast } from "@nasti/ui/hooks"
import { ToastAction } from "@nasti/ui/toast"
import { cn } from "@nasti/ui/utils"
import { Link, useNavigate } from "@tanstack/react-router"

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })

const bagLabel = (bag: {
  species_name: string | null
  collection_code: string | null
  weight_grams: number
}) =>
  `${bag.species_name ?? "Unknown species"} · ${bag.collection_code ?? "No collection code"} · ${bag.weight_grams} g`

const totalGrams = (bags: { weight_grams: number }[]) =>
  bags.reduce((sum, bag) => sum + bag.weight_grams, 0)

// A single bag already shows its weight on its own line, so only several
// bags need a total.
const bagsSummary = (bags: { weight_grams: number }[]) =>
  bags.length > 1 ? `${bags.length} bags · ${totalGrams(bags)} g` : null

const joinDetails = (...parts: (string | null)[]) =>
  parts.filter(Boolean).join(" · ")

const DESTRUCTIVE_ACTION = "bg-red-600 text-white hover:bg-red-700"

const AMBER_BADGE =
  "border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300"

const EmptyState = ({ children }: { children: string }) => (
  <p className="text-muted-foreground text-sm">{children}</p>
)

const Note = ({ children }: { children: string }) => (
  <p className="whitespace-pre-line text-sm">
    <span className="font-medium">Note: </span>
    {children}
  </p>
)

const IncomingRequestCard = ({
  request,
}: {
  request: IncomingTransferRequest
}) => {
  const { toast } = useToast()
  const navigate = useNavigate()
  const { organisation } = useUserStore()
  const respond = useRespondTransferLinkRequest()
  const { data: notesByTransfer } = useIncomingTransferNotes()
  // One request can carry several transfers, each with its own note.
  const notes = [...new Set(request.bags.map((bag) => bag.transfer_id))]
    .map((transferId) => ({
      transferId,
      note: notesByTransfer?.get(transferId),
    }))
    .filter((entry) => Boolean(entry.note))

  const handleRespond = async (accept: boolean) => {
    try {
      await respond.mutateAsync({ request_id: request.request_id, accept })
      toast(
        accept
          ? {
              description: `Received ${totalGrams(request.bags)} g from ${request.requesting_org_name}`,
              action: (
                <ToastAction
                  altText="View received seed"
                  onClick={() =>
                    navigate({
                      to: "/inventory",
                      // A testing organisation's own seed is on its Owned view.
                      search: organisation?.is_testing_provider
                        ? { view: "owned" }
                        : {},
                    })
                  }
                >
                  View
                </ToastAction>
              ),
            }
          : {
              description: `Declined the request from ${request.requesting_org_name}`,
            },
      )
    } catch (error) {
      toast({
        variant: "destructive",
        description:
          error instanceof Error
            ? error.message
            : "Failed to respond to the request",
      })
    }
  }

  return (
    <Card className="flex flex-col gap-3 p-4">
      <div>
        <h3 className="font-semibold">{request.requesting_org_name}</h3>
        <p className="text-muted-foreground text-sm">
          {joinDetails(
            `Requested ${formatDate(request.created_at)}`,
            bagsSummary(request.bags),
          )}
        </p>
      </div>
      <ul className="text-sm">
        {request.bags.map((bag) => (
          <li key={bag.transfer_id + bagLabel(bag)}>{bagLabel(bag)}</li>
        ))}
      </ul>
      {notes.map((entry) => (
        <Note key={entry.transferId}>{entry.note ?? ""}</Note>
      ))}
      <p className="text-muted-foreground text-sm">
        Accepting also lets them send you seed in future without asking.
      </p>
      <div className="flex gap-2">
        <Button
          disabled={respond.isPending}
          onClick={() => handleRespond(true)}
        >
          Accept
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" disabled={respond.isPending}>
              Decline
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Decline {request.requesting_org_name}?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Their bags are released and the request is closed.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep request</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => handleRespond(false)}
                className={DESTRUCTIVE_ACTION}
              >
                Decline
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Card>
  )
}

const OutgoingTransferCard = ({ transfer }: { transfer: OutgoingTransfer }) => {
  const { toast } = useToast()
  const cancel = useCancelOwnershipTransfer()
  const description = `${totalGrams(transfer.items)} g to ${transfer.recipient_org_name}`

  const handleCancel = async () => {
    try {
      await cancel.mutateAsync(transfer.transfer_id)
      toast({ description: `Cancelled ${description}` })
    } catch (error) {
      toast({
        variant: "destructive",
        description:
          error instanceof Error ? error.message : "Failed to cancel transfer",
      })
    }
  }

  return (
    <Card className="flex flex-col gap-3 p-4">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">To {transfer.recipient_org_name}</h3>
          <Badge variant="outline" className={AMBER_BADGE}>
            Waiting
          </Badge>
        </div>
        <p className="text-muted-foreground text-sm">
          {joinDetails(
            `Sent ${formatDate(transfer.created_at)}`,
            bagsSummary(transfer.items),
          )}
        </p>
      </div>
      <ul className="text-sm">
        {transfer.items.map((item) => (
          <li key={item.sub_batch_id}>{bagLabel(item)}</li>
        ))}
      </ul>
      {transfer.notes && <Note>{transfer.notes}</Note>}
      <div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" disabled={cancel.isPending}>
              Cancel transfer
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel {description}?</AlertDialogTitle>
              <AlertDialogDescription>
                The bags are released back to you.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep transfer</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleCancel}
                className={DESTRUCTIVE_ACTION}
              >
                Cancel transfer
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Card>
  )
}

const IncomingRequests = ({ data }: { data: TransferLinkRequests }) => {
  const { organisation } = useUserStore()

  return (
    <>
      {organisation?.accepts_transfers === false && (
        <div className="rounded-md border border-amber-500 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          You are not accepting transfers.{" "}
          <Link
            to="/settings/organisation-details"
            className="font-medium underline"
          >
            Turn on
          </Link>
        </div>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Incoming requests</h2>
        {data.incoming_requests.length === 0 ? (
          <EmptyState>None</EmptyState>
        ) : (
          data.incoming_requests.map((request) => (
            <IncomingRequestCard key={request.request_id} request={request} />
          ))
        )}
      </section>
    </>
  )
}

const Partners = ({ data }: { data: TransferLinkRequests }) => {
  const { organisation } = useUserStore()

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold">Partners</h2>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold">You can send to</h3>
          {data.outgoing_links.length === 0 ? (
            <EmptyState>None yet</EmptyState>
          ) : (
            <ul className="flex flex-col gap-1 text-sm">
              {data.outgoing_links.map((link) => (
                <li key={link.recipient_org_name}>
                  {link.recipient_org_name}{" "}
                  <span className="text-muted-foreground">
                    since {formatDate(link.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">Can send to you</h3>
            {organisation?.accepts_transfers === false &&
              data.incoming_links.length > 0 && (
                <Badge variant="outline" className={AMBER_BADGE}>
                  Paused
                </Badge>
              )}
          </div>
          {data.incoming_links.length === 0 ? (
            <EmptyState>None yet</EmptyState>
          ) : (
            <ul className="flex flex-col gap-1 text-sm">
              {data.incoming_links.map((link) => (
                <li key={link.sender_org_name}>
                  {link.sender_org_name}{" "}
                  <span className="text-muted-foreground">
                    since {formatDate(link.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

const HISTORY_STATUS: Record<
  TransferHistoryEntry["status"],
  { label: string; className: string }
> = {
  completed: {
    label: "Transferred",
    className:
      "border-green-600 bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-300",
  },
  declined: {
    label: "Declined",
    className:
      "border-red-500 bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-300",
  },
  cancelled: { label: "Cancelled", className: "text-muted-foreground" },
  recipient_stopped_accepting: {
    label: "Recipient opted out",
    className: "text-muted-foreground",
  },
}

/**
 * The sender's record of closed transfers. It is separate from batch history
 * because a batch whose seed has all gone no longer appears in the inventory.
 */
const TransferHistory = () => {
  const { data, isLoading, error } = useTransferHistory()

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold">History</h2>
      {isLoading ? (
        <EmptyState>Loading...</EmptyState>
      ) : error || !data ? (
        <p className="text-sm text-red-700 dark:text-red-400">
          {error?.message ?? "Failed to load transfer history"}
        </p>
      ) : data.length === 0 ? (
        <EmptyState>None yet</EmptyState>
      ) : (
        <Card className="divide-y">
          {data.map((entry) => (
            <div key={entry.transfer_id} className="flex flex-col gap-1 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">To {entry.recipient_org_name}</h3>
                <Badge
                  variant="outline"
                  className={cn(HISTORY_STATUS[entry.status].className)}
                >
                  {HISTORY_STATUS[entry.status].label}
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm">
                {joinDetails(
                  formatDate(entry.resolved_at ?? entry.created_at),
                  bagsSummary(entry.items),
                )}
              </p>
              <ul className="text-sm">
                {entry.items.map((item) => (
                  <li key={item.sub_batch_id}>
                    {item.species_name ?? "Unknown species"} ·{" "}
                    {item.batch_code ?? "No batch code"} · {item.weight_grams} g
                  </li>
                ))}
              </ul>
              {entry.notes && <Note>{entry.notes}</Note>}
            </div>
          ))}
        </Card>
      )}
    </section>
  )
}

export const TransferPartners = () => {
  const { isAdmin, hasPermission } = useUserStore()
  const { data, isLoading, error } = useTransferLinkRequests()

  // The same level the server asks for to send or cancel a transfer.
  if (!hasPermission("inventory")) {
    return (
      <p className="text-muted-foreground text-sm">
        You need inventory access to see transfers.
      </p>
    )
  }

  if (isLoading) return <EmptyState>Loading...</EmptyState>

  if (error || !data) {
    return (
      <p className="text-sm text-red-700 dark:text-red-400">
        {error?.message ?? "Failed to load transfers"}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      {isAdmin && <IncomingRequests data={data} />}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Pending outgoing transfers</h2>
        {data.outgoing_transfers.length === 0 ? (
          <EmptyState>None</EmptyState>
        ) : (
          data.outgoing_transfers.map((transfer) => (
            <OutgoingTransferCard
              key={transfer.transfer_id}
              transfer={transfer}
            />
          ))
        )}
      </section>

      {isAdmin && <Partners data={data} />}

      {/* Last, because it only ever grows. */}
      <TransferHistory />
    </div>
  )
}
