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
import { Button } from "@nasti/ui/button"
import { useOpenClose } from "@nasti/ui/hooks"
import {
  BrushCleaning,
  Calendar,
  ChevronDown,
  ChevronRight,
  Edit,
  FileWarningIcon,
  FlaskConical,
  MicroscopeIcon,
  Pencil,
  Trash2,
} from "lucide-react"
import { useState, type ReactNode } from "react"

import { CollectionListItemWithModal } from "@/components/collections/CollectionListItem"
import { BatchContainerBadges } from "@/components/inventory/BatchContainerBadges"
import { BatchCleaningPhotos } from "@/components/batches/BatchCleaningPhotos"
import { BatchTransferHistory } from "@/components/inventory/BatchHistory"
import { BatchProvenance } from "@/components/transfers/BatchProvenance"
import { QualityTestModal } from "@/components/tests/QualityTestModal"
import {
  useActiveAssignmentsForBatch,
  type BatchAssignmentWithOrg,
} from "@/hooks/useBatchAssignments"
import type { BatchWithCurrentLocationAndSpecies } from "@/hooks/useBatches"
import {
  useBatchDetail,
  useBatchHistory,
  useCanDeleteBatch,
  useBatchSourceCollectionIds,
} from "@/hooks/useBatches"
import { useBatchTests } from "@/hooks/useBatchTests"
import {
  useReceivedBatchProvenance,
  useReceivedBatchSources,
} from "@/hooks/useTransfers"
import { useReservedBagCount } from "@/components/transfers/TransferBadges"
import useUserStore from "@/store/userStore"
import { TaxonName } from "@nasti/common"
import type { QualityTest } from "@nasti/common/types"
import { Badge } from "@nasti/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  withTooltip,
} from "@nasti/ui/tooltip"
import { cn } from "@nasti/ui/utils"
import { SubBatchesTable } from "./SubBatches"
import { useSubBatches } from "@/hooks/useSubBatches"

// =============================================================================
// Types
// =============================================================================

export type BatchType = BatchWithCurrentLocationAndSpecies

export interface BaseBatchTableRowProps {
  batch: BatchType
  onDelete?: (batchId: string) => void
  onSubBatchStorageMove?: (
    batch: BatchWithCurrentLocationAndSpecies,
    subBatchId: string,
  ) => void
  className?: string
}

// =============================================================================
// Shared Sub-components
// =============================================================================

const ParentBatchBadge = withTooltip(
  <Badge variant="secondary">Parent batch</Badge>,
)

export const NeedsProcessingIcon = withTooltip(
  <FileWarningIcon className="h-4 w-4 text-orange-600" />,
)

export const StatusCleanedIcon = withTooltip(
  <BrushCleaning className="h-4 w-4" />,
)
export const StatusTreatedIcon = withTooltip(
  <FlaskConical className="h-4 w-4" />,
)

export const StatusTestedIcon = withTooltip(
  <MicroscopeIcon className="h-4 w-4" />,
)

/**
 * Displays the quality test history for a batch, including tests from parent batches
 */
export const BatchTestHistory = ({
  batch,
}: {
  batch: BatchWithCurrentLocationAndSpecies
}) => {
  const [editingTest, setEditingTest] = useState<QualityTest | null>(null)
  const { isOpen: isEditModalOpen, setIsOpen: setIsEditModalOpen } =
    useOpenClose()

  const { data: tests, isPending: isPendingTests } = useBatchTests(batch.id)
  const { data: history, isPending: isPendingBatchHistory } = useBatchHistory(
    batch.id,
  )
  const hasTests = tests?.length && tests.length > 0
  const { data: receivedSources } = useReceivedBatchSources()
  const { data: parentTests, isPending: isPendingParentTests } = useBatchTests(
    !hasTests && history?.parent_batch_id
      ? history?.parent_batch_id
      : undefined,
  )

  const isParentTests =
    !isPendingTests &&
    tests?.length === 0 &&
    parentTests?.length &&
    parentTests.length > 0
  const displayTests = (isParentTests ? parentTests : tests) ?? []

  const handleEditTest = (test: QualityTest) => {
    setEditingTest(test)
    setIsEditModalOpen(true)
  }

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false)
    setEditingTest(null)
  }

  if (isPendingTests || isPendingBatchHistory || isPendingParentTests)
    return (
      <div className="animate-pulse space-y-2">
        <div className="h-4 w-1/4 rounded bg-gray-200"></div>
      </div>
    )

  // A received batch lists the tests that came with it under Provenance, so an
  // empty box above them would read as a contradiction.
  if (displayTests.length === 0 && receivedSources?.has(batch.id)) return null

  return (
    <>
      <div className="flex flex-col gap-2 rounded-sm border border-gray-400 p-2">
        <span className="text-sm">Quality Test History</span>
        {displayTests.length > 0 ? (
          <div className="bg-muted/20 max-h-32 space-y-2 overflow-y-auto rounded-lg p-3">
            {displayTests.map((test) => (
              <div key={test.id} className="flex items-center gap-3 text-sm">
                {test.tested_at && (
                  <div className="flex items-center gap-2">
                    <Calendar className="text-sm" />
                    <span className="font-mono text-sm">
                      {new Date(test.tested_at).toLocaleDateString()}
                    </span>
                    {isParentTests && (
                      <ParentBatchBadge>
                        This test was carried out on the parent batch
                      </ParentBatchBadge>
                    )}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  {test.result.test_type}
                </div>
                <QualityTestStats
                  statistics={test.statistics}
                  repeatsCount={test.result.repeats.length}
                />
                {!isParentTests && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditTest(test)}
                    title="Edit test"
                    className="h-6 w-6 cursor-pointer p-0"
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-muted-foreground text-xs">No tests found</div>
        )}
      </div>

      {editingTest && (
        <QualityTestModal
          isOpen={isEditModalOpen}
          onClose={handleCloseEditModal}
          batchId={batch.id}
          subBatchId={editingTest.sub_batch_id}
          existingTest={editingTest}
        />
      )}
    </>
  )
}

/**
 * Displays quality test statistics in a consistent format
 */
export const QualityTestStats = ({
  statistics,
  repeatsCount,
}: {
  statistics: QualityTest["statistics"]
  repeatsCount?: number
}) => (
  <div className="flex gap-2">
    <div className="flex items-center gap-2">
      <span className="text-sm">
        TSW{" "}
        <span className="font-mono font-bold">
          {statistics.tpsu.toFixed(3)}g
        </span>
      </span>
    </div>
    <div className="flex items-center gap-2">
      <span className="text-sm">
        PLS{" "}
        <span className="font-mono font-bold">
          {(statistics.pls * 100).toFixed(2)}%{" "}
          {statistics.standardError && (
            <span>± {statistics.standardError?.toFixed(3)}%</span>
          )}
        </span>
      </span>
    </div>
    {repeatsCount !== undefined && (
      <div className="flex items-center gap-2">
        <span className="text-sm">
          Reps
          <span className="font-mono font-bold"> {repeatsCount}</span>
        </span>
      </div>
    )}
  </div>
)

/**
 * Displays the Species Name
 */
export const BatchSpeciesNameField = ({
  batch,
}: {
  batch: BatchWithCurrentLocationAndSpecies
}) => {
  if (!batch.species) return null
  return <TaxonName name={batch.species.name} className="text-sm" />
}

/**
 * Displays the status of the batch
 */
export const BatchStatusField = ({
  batch,
}: {
  batch: BatchWithCurrentLocationAndSpecies
}) => {
  return (
    <span className="flex gap-1 text-sm">
      {batch.is_treated && <StatusTreatedIcon>Treated</StatusTreatedIcon>}
      {batch.is_cleaned && <StatusCleanedIcon>Cleaned</StatusCleanedIcon>}
      {batch.latest_quality_statistics && (
        <StatusTestedIcon>Tested</StatusTestedIcon>
      )}
    </span>
  )
}

/**
 * Displays the count of sub-batches for a batch
 */
export const BatchSubBatchCountField = ({
  batch,
}: {
  batch: BatchWithCurrentLocationAndSpecies
}) => {
  const { data: subBatches } = useSubBatches(batch.id)
  return <span className="font-mono text-sm">{subBatches?.length ?? 0}</span>
}

/**
 * Displays the latest quality statistics for a batch
 */
export const LatestQualityStatistics = ({
  statistics,
}: {
  statistics: NonNullable<
    BatchWithCurrentLocationAndSpecies["latest_quality_statistics"]
  >
}) => (
  <div className="space-y-2 border-t pt-2">
    <div className="text-muted-foreground text-xs">
      Latest Quality Statistics
    </div>
    <div className="grid grid-cols-6 gap-2">
      <div className="flex items-center gap-2">
        <span className="text-sm">
          TSW <span className="font-bold">{statistics.tpsu.toFixed(3)}g</span>
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm">
          PLS{" "}
          <span className="font-bold">
            {(statistics.pls * 100).toFixed(2)}%
          </span>
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm">
          PSU Number <span className="font-bold">{statistics.psuCount}</span>
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm">
          PLS Number<span className="font-bold"> {statistics.plsCount}</span>
        </span>
      </div>
    </div>
  </div>
)

/**
 * Delete button with confirmation dialog
 */
export const BatchDeleteButton = ({
  batchId,
  canDelete,
  disabled,
  onDelete,
}: {
  batchId: string
  canDelete: boolean
  disabled?: boolean
  onDelete?: (batchId: string) => void
}) => {
  // Deleting removes every bag, including one reserved for a pending transfer.
  const hasReservedBag = useReservedBagCount(batchId) > 0
  const blockedReason = hasReservedBag
    ? "Can't delete: a bag is reserved for transfer"
    : !canDelete
      ? "Cannot delete: batch has splits, merges, or processing events"
      : null

  return (
    <TooltipProvider>
      <Tooltip>
        <AlertDialog>
          {/* A disabled button takes no pointer events, so the wrapper is what
              shows the reason. */}
          <TooltipTrigger asChild>
            <span>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={disabled || blockedReason !== null}
                  className="cursor-pointer text-red-600 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:text-gray-500 disabled:opacity-50"
                  aria-label={blockedReason ?? "Delete"}
                  title={blockedReason === null ? "Delete" : undefined}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
            </span>
          </TooltipTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Batch</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this batch? This action cannot
                be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => onDelete?.(batchId)}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        {blockedReason && <TooltipContent>{blockedReason}</TooltipContent>}
      </Tooltip>
    </TooltipProvider>
  )
}

// =============================================================================
// Batch Row Data Hook
// =============================================================================

/**
 * Custom hook that fetches all common data needed for batch table rows
 */
export const useBatchRowData = (batchId: string) => {
  const { data: batchDetail, isLoading: detailLoading } =
    useBatchDetail(batchId)
  const { data: canDeleteData } = useCanDeleteBatch(batchId)
  // Several bags of one batch can be out at different laboratories at once, so
  // this is a set rather than a single row. Asking for one would silently show
  // whichever the database happened to return first.
  const { data: activeAssignments } = useActiveAssignmentsForBatch(batchId)

  return {
    batchDetail,
    detailLoading,
    canDelete: canDeleteData?.canDelete ?? true,
    activeAssignments: activeAssignments ?? new Map(),
  }
}

// =============================================================================
// Expanded Details Components
// =============================================================================

interface BatchExpandedDetailsProps {
  batch: BatchType
  detailLoading: boolean
  /** Bags of this batch already out at a laboratory. */
  assignedBagIds?: Set<string>
  onEdit?: (batch: BatchWithCurrentLocationAndSpecies) => void
  onSubBatchStorageMove?: (subBatchId: string) => void
  onSubBatchSplit?: (subBatchId: string) => void
  onSubBatchQualityTest?: (subBatchId: string) => void
}

/**
 * The expanded details section shown when a row is clicked
 */
export const BatchExpandedDetails = ({
  batch,
  detailLoading,
  assignedBagIds,
  onEdit,
  onSubBatchStorageMove,
  onSubBatchSplit,
  onSubBatchQualityTest,
}: BatchExpandedDetailsProps) => {
  return (
    <div className="space-y-4">
      <h4 className="text-lg">Batch Details</h4>
      <BatchCollectionDetails batch={batch} />
      {detailLoading ? (
        <BatchDetailsSkeleton />
      ) : (
        <BatchDetailsContent batch={batch} onEdit={onEdit} />
      )}
      <SubBatchesTable
        batchId={batch.id}
        batchCode={batch.code}
        assignedBagIds={assignedBagIds}
        onStorageMove={onSubBatchStorageMove}
        onSubBatchSplit={onSubBatchSplit}
        onSubBatchQualityTest={onSubBatchQualityTest}
      />
      {batch.latest_quality_statistics ? (
        <LatestQualityStatistics statistics={batch.latest_quality_statistics} />
      ) : (
        <ReceivedLatestQualityStatistics batchId={batch.id} />
      )}
      <BatchTestHistory batch={batch} />
      <ReceivedBatchProvenance batchId={batch.id} />
      <BatchTransferHistory batchId={batch.id} />
    </div>
  )
}

/**
 * Provenance only exists for the batch a transfer created. The provenance
 * function refuses any other batch (including the cleaned output of received
 * seed, which starts a fresh history), so ask it only for a batch the caller
 * received.
 */
const ReceivedBatchProvenance = ({ batchId }: { batchId: string }) => {
  const { data: receivedSources } = useReceivedBatchSources()

  if (!receivedSources?.has(batchId)) return null
  return <BatchProvenance batchId={batchId} />
}

/**
 * A received batch has no tests of its own, so the view's
 * `latest_quality_statistics` is empty. Its latest quality result is the most
 * recent one captured in the transfer snapshot, shown in the same component
 * the originator sees.
 */
const ReceivedLatestQualityStatistics = ({ batchId }: { batchId: string }) => {
  const { data: receivedSources } = useReceivedBatchSources()
  if (!receivedSources?.has(batchId)) return null
  return <ReceivedLatestQualityStatisticsContent batchId={batchId} />
}

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value)

const ReceivedLatestQualityStatisticsContent = ({
  batchId,
}: {
  batchId: string
}) => {
  const { data: provenance } = useReceivedBatchProvenance(batchId)

  const latest = provenance?.tests
    .filter((test) => test.type === "quality" && test.statistics)
    .sort(
      (a, b) =>
        new Date(b.tested_at).getTime() - new Date(a.tested_at).getTime(),
    )[0]?.statistics
  if (!latest) return null
  // Snapshots can lack fields, and the shared component needs them all.
  if (!isNumber(latest.tpsu) || !isNumber(latest.pls)) return null

  return (
    <LatestQualityStatistics
      statistics={{
        tpsu: latest.tpsu,
        psu: latest.psu ?? 0,
        vsu: latest.vsu ?? 0,
        pls: latest.pls,
        plsCount: latest.plsCount ?? 0,
        psuCount: latest.psuCount ?? 0,
        standardError: latest.standardError ?? 0,
        repeat_count: latest.repeat_count ?? 0,
      }}
    />
  )
}

const BatchCollectionDetails = ({ batch }: { batch: BatchType }) => {
  const { organisation } = useUserStore()
  const isTesting = organisation?.is_testing_provider

  // don't show the collection modal for testing orgs
  if (isTesting) return null
  if (!batch.collection_id) return <CombinedSources batch={batch} />
  return (
    <div className="flex flex-col gap-2">
      <span className="font-semibold">Collection</span>
      <span className="lg:max-w-1/2">
        <CollectionListItemWithModal id={batch.collection_id} />
      </span>
    </div>
  )
}

/**
 * The collections a batch with no collection of its own was made from: a
 * combined batch, or anything cleaned, split or merged from one.
 */
const CombinedSources = ({ batch }: { batch: BatchType }) => {
  const { data: collectionIds } = useBatchSourceCollectionIds(batch.id)

  if (!collectionIds || collectionIds.length === 0) return null

  return (
    <div className="flex flex-col gap-2">
      <span className="font-semibold">
        {collectionIds.length === 1
          ? "Collection"
          : `Combined from ${collectionIds.length} collections`}
      </span>
      <div className="lg:max-w-1/2 flex flex-col gap-2">
        {collectionIds.map((id) => (
          <CollectionListItemWithModal key={id} id={id} />
        ))}
      </div>
    </div>
  )
}

const BatchDetailsSkeleton = () => (
  <div className="animate-pulse space-y-2">
    <div className="h-4 w-1/4 rounded bg-gray-200"></div>
    <div className="h-4 w-1/3 rounded bg-gray-200"></div>
    <div className="h-4 w-1/2 rounded bg-gray-200"></div>
  </div>
)

const BatchDetailsContent = ({
  batch,
  onEdit,
}: {
  batch: BatchType
  onEdit?: (batch: BatchWithCurrentLocationAndSpecies) => void
}) => {
  const hasBatchWeight = batch.weights?.current_weight || batch.weight_grams
  return (
    <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2 lg:grid-cols-3">
      {hasBatchWeight && (
        <div>
          <span className="font-medium">Total Weight:</span>
          <div className="mt-1 text-xs">
            {batch.weights?.current_weight ? (
              <>
                <div>Current: {batch.weights.current_weight}g</div>
                {batch.weights.original_weight != null &&
                  batch.weights.current_weight !==
                    batch.weights.original_weight && (
                    <div className="text-muted-foreground">
                      Original: {batch.weights.original_weight}g
                    </div>
                  )}
              </>
            ) : (
              batch.weight_grams && <div>{batch.weight_grams}g</div>
            )}
          </div>
        </div>
      )}

      {batch.weight_grams === null && (
        <div>
          <span className="font-medium">Containers:</span>
          <div className="mt-1">
            <BatchContainerBadges batch={batch} />
          </div>
        </div>
      )}

      <div className="md:col-span-2 lg:col-span-3">
        <div className="flex items-center gap-1">
          <span className="font-medium">Notes:</span>
          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(batch)}
              title="Notes"
            >
              <Edit className="h-6 w-6" />
            </Button>
          )}
        </div>
        <div className="text-muted-foreground mt-1 text-xs">{batch.notes}</div>
      </div>

      <BatchCleaningPhotos batch={batch} />
    </div>
  )
}

// =============================================================================
// Main Row Cell Components
// =============================================================================

/**
 * Weight cell with current and original weights
 */
export const WeightCell = ({ batch }: { batch: BatchType }) => (
  <div className="flex flex-col items-end gap-0.5">
    <span className="text-sm font-medium">{batch.weights?.current_weight}</span>
    {batch.weights?.original_weight != null &&
      batch.weights.current_weight !== batch.weights.original_weight && (
        <span className="text-muted-foreground text-xs">
          of {batch.weights.original_weight}
        </span>
      )}
  </div>
)

/**
 * Created date cell
 */
export const CreatedDateCell = ({ batch }: { batch: BatchType }) => (
  <div className="flex items-center gap-2">
    <Calendar className="h-4 w-4 text-gray-500" />
    <span className="text-sm">
      {new Date(batch.created_at || "").toLocaleDateString()}
    </span>
  </div>
)

/**
 * Expand/collapse button with batch code
 */
export const BatchCodeCell = ({
  batch,
  isExpanded,
  onToggle,
  statusBadge,
}: {
  batch: BatchType
  isExpanded: boolean
  onToggle: () => void
  statusBadge?: ReactNode
}) => {
  const hasWeight = batch.weight_grams !== null

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="sm"
        className="h-6 w-6 p-0"
        onClick={(e) => {
          e.stopPropagation()
          onToggle()
        }}
      >
        {isExpanded ? (
          <ChevronDown className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-4 w-4" />
        )}
      </Button>
      <span className="font-mono text-sm">{batch.code}</span>
      {!hasWeight && (
        <NeedsProcessingIcon>Requires processing</NeedsProcessingIcon>
      )}
      {statusBadge}
    </div>
  )
}

// =============================================================================
// Assignment Status Badges
// =============================================================================

interface AssignmentBadgeProps {
  assignments: BatchAssignmentWithOrg[]
}

/**
 * How much of this batch is currently out at a laboratory.
 *
 * Counted in bags, because that is the unit that leaves: a batch can have
 * several out at once, at different organisations. There is no sample-versus-
 * full-batch wording any more — a sample is a bag that was split off first.
 */
export const GeneralOrgAssignmentBadge = ({
  assignments,
}: AssignmentBadgeProps) => {
  if (assignments.length === 0) return null

  const organisations = [
    ...new Set(
      assignments.map(
        (a) => a.assigned_to_org?.name ?? "an unknown laboratory",
      ),
    ),
  ]

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>
          <Badge
            variant="outline"
            className="border-blue-500 bg-blue-50 text-xs text-blue-700"
          >
            {assignments.length === 1
              ? "1 bag out"
              : `${assignments.length} bags out`}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <p>
            {assignments.length === 1
              ? "1 bag is"
              : `${assignments.length} bags are`}{" "}
            with {organisations.join(", ")}
          </p>
          <p className="text-muted-foreground text-xs">
            Sent:{" "}
            {new Date(
              assignments
                .map((a) => a.assigned_at)
                .sort()
                .at(-1) as string,
            ).toLocaleDateString()}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

// =============================================================================
// Row Container Component
// =============================================================================

interface BatchTableRowContainerProps {
  batch: BatchType
  isExpanded: boolean
  onToggleExpand: () => void
  className?: string
  rowClassName?: string
  statusBadge?: ReactNode
  /**
   * Testing organisations hold a batch through an assignment, so these two
   * columns say something different for them — what was sent and when it was
   * assigned, rather than the batch's own processing state and creation date.
   * Left undefined, both fall back to the General inventory rendering.
   */
  statusCell?: ReactNode
  dateCell?: ReactNode
  actionButtons: ReactNode
  detailLoading: boolean
  /** Bags of this batch already out at a laboratory. */
  assignedBagIds?: Set<string>
  onEdit?: (batch: BatchWithCurrentLocationAndSpecies) => void
  onSubBatchQualityTest?: (subBatchId: string) => void
  onSubBatchSplit?: (subBatchId: string) => void
  onSubBatchStorageMove?: (subBatchId: string) => void
}

/**
 * Generic container for batch table rows that handles the common structure
 */
export const BatchTableRowContainer = ({
  batch,
  isExpanded,
  onToggleExpand,
  className,
  rowClassName,
  statusBadge,
  statusCell,
  dateCell,
  actionButtons,
  detailLoading,
  assignedBagIds,
  onEdit,
  onSubBatchSplit,
  onSubBatchQualityTest,
  onSubBatchStorageMove,
}: BatchTableRowContainerProps) => (
  <>
    <tr
      className={cn(
        "hover:bg-muted/50 cursor-pointer border-b transition-colors",
        rowClassName,
        className,
      )}
      onClick={onToggleExpand}
    >
      <td className="px-4 py-3">
        <BatchCodeCell
          batch={batch}
          isExpanded={isExpanded}
          onToggle={onToggleExpand}
          statusBadge={statusBadge}
        />
      </td>

      <td className="px-4 py-3">
        <BatchSpeciesNameField batch={batch} />
      </td>

      <td className="px-4 py-3">
        {statusCell ?? <BatchStatusField batch={batch} />}
      </td>

      <td className="px-4 py-3">
        <BatchSubBatchCountField batch={batch} />
      </td>

      <td className="px-4 py-3 text-right">
        <WeightCell batch={batch} />
      </td>

      <td className="px-4 py-3">
        {dateCell ?? <CreatedDateCell batch={batch} />}
      </td>

      <td className="px-4 py-3">
        <div className="[&_button]:h-8 [&_button]:cursor-pointer [&_button]:px-1">
          <div
            className="flex items-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            {actionButtons}
          </div>
        </div>
      </td>
    </tr>

    {isExpanded && (
      <tr className="bg-muted/25 border-b">
        <td colSpan={7} className="px-4 py-4">
          <BatchExpandedDetails
            batch={batch}
            detailLoading={detailLoading}
            assignedBagIds={assignedBagIds}
            onEdit={onEdit}
            onSubBatchStorageMove={onSubBatchStorageMove}
            onSubBatchSplit={onSubBatchSplit}
            onSubBatchQualityTest={onSubBatchQualityTest}
          />
        </td>
      </tr>
    )}
  </>
)
