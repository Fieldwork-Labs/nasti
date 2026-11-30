import { Badge } from "@nasti/ui/badge"
import { cn } from "@nasti/ui/utils"
import { Link } from "@tanstack/react-router"
import { ArrowDownToLine, Lock } from "lucide-react"

import { useSubBatches } from "@/hooks/useSubBatches"
import {
  useReceivedBatchSources,
  useReceivedSeedBatchIds,
  useSubBatchReservations,
} from "@/hooks/useTransfers"

export const RECEIVED_SEED_MIX_COMBINE_MESSAGE =
  "Seed received from another organisation can't be mixed or combined yet"

export const reservedTitle = (recipientOrgName: string) =>
  `Reserved for transfer to ${recipientOrgName}. Cancel the transfer to use this bag again.`

const RESERVED_BADGE =
  "border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300"

export const ReservedForTransferBadge = ({
  recipientOrgName,
  className,
}: {
  recipientOrgName: string
  className?: string
}) => (
  // Links to where the transfer can be cancelled. The click must not also
  // toggle or select the row the badge sits in.
  <Link
    to="/settings/transfer-partners"
    onClick={(event) => event.stopPropagation()}
    className="w-fit"
  >
    <Badge
      variant="outline"
      title={reservedTitle(recipientOrgName)}
      className={cn(RESERVED_BADGE, className)}
    >
      <Lock />
      Reserved for {recipientOrgName}
    </Badge>
  </Link>
)

/** How many of a batch's bags are reserved for a pending transfer. */
export const useReservedBagCount = (batchId: string) => {
  const { data: bags } = useSubBatches(batchId)
  const { data: reservations } = useSubBatchReservations()
  return bags?.filter((bag) => bag.id && reservations?.has(bag.id)).length ?? 0
}

/**
 * How much of a batch is reserved, for its collapsed row. Renders nothing when
 * no bag is.
 */
export const ReservedBagsBadge = ({ batchId }: { batchId: string }) => {
  const count = useReservedBagCount(batchId)
  if (count === 0) return null

  return (
    <Link
      to="/settings/transfer-partners"
      onClick={(event) => event.stopPropagation()}
      className="w-fit"
    >
      <Badge variant="outline" className={RESERVED_BADGE}>
        <Lock />
        {count === 1 ? "1 bag reserved" : `${count} bags reserved`}
      </Badge>
    </Link>
  )
}

export const ReceivedFromBadge = ({
  senderOrgName,
  receivedAt,
  className,
}: {
  senderOrgName: string
  receivedAt: string
  className?: string
}) => (
  <Badge
    variant="outline"
    title={`Received on ${new Date(receivedAt).toLocaleDateString()}`}
    className={cn(
      "border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
      className,
    )}
  >
    <ArrowDownToLine />
    Received from {senderOrgName}
  </Badge>
)

/** Renders nothing unless the batch was received directly in a transfer. */
export const ReceivedBatchBadge = ({
  batchId,
  className,
}: {
  batchId: string
  className?: string
}) => {
  const { data: sources } = useReceivedBatchSources()
  const source = sources?.get(batchId)
  if (!source) return null
  return (
    <ReceivedFromBadge
      senderOrgName={source.sender_org_name}
      receivedAt={source.received_at}
      className={className}
    />
  )
}

/** Whether a batch is received seed or was cleaned from received seed. */
export const useIsReceivedSeed = (batchId: string) => {
  const { data } = useReceivedSeedBatchIds()
  return Boolean(data?.has(batchId))
}

/** Reservation for a bag, if it is reserved for a pending transfer. */
export const useBagReservation = (subBatchId: string) => {
  const { data } = useSubBatchReservations()
  return data?.get(subBatchId)
}
