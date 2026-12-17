import {
  getAlaOccurrencesByLocation,
  getNextOccurrencesStart,
  MAX_OCCURRENCE_RESULTS,
  OCCURRENCE_PAGE_SIZE,
  type OccurrenceByLocation,
  type OccurrencesQueryResponse,
} from "@fieldworklabs/ala-ts"
import {
  type InfiniteData,
  type UndefinedInitialDataInfiniteOptions,
  useInfiniteQuery,
} from "@tanstack/react-query"
import { useCallback, useMemo } from "react"

type OccurrencesPage = OccurrencesQueryResponse<OccurrenceByLocation> | null

type UseALAOccurrencesOptions = {
  lat?: number
  lng?: number
  radius?: number
  maxResults?: number
  pageSize?: number
} & Partial<
  UndefinedInitialDataInfiniteOptions<
    OccurrencesPage,
    Error,
    InfiniteData<OccurrencesPage, unknown>,
    readonly unknown[],
    number
  >
>

/** Plant occurrence records near a point, loaded a page at a time. */
export const useALAOccurrencesByLocation = ({
  radius = 50,
  maxResults = MAX_OCCURRENCE_RESULTS,
  pageSize = OCCURRENCE_PAGE_SIZE,
  lat,
  lng,
  ...options
}: UseALAOccurrencesOptions) => {
  const query = useInfiniteQuery({
    ...options,
    queryKey: [
      "alaOccurrences",
      "byLocation",
      `${lat}-${lng}`,
      radius,
      maxResults,
    ],
    queryFn: ({ pageParam, signal }) =>
      getAlaOccurrencesByLocation({
        lat,
        lng,
        radius,
        maxResults,
        pageSize,
        pageParam,
        signal,
      }),
    getNextPageParam: (page) =>
      page ? getNextOccurrencesStart(page, maxResults) : undefined,
    initialPageParam: 0,
    refetchOnMount: false,
  })
  const { data, hasNextPage, isFetching, fetchNextPage } = query

  const occurrences = useMemo(
    () => data?.pages.flatMap((page) => page?.occurrences ?? []) ?? [],
    [data],
  )

  /** Loads the next page, if there is one and nothing is loading. */
  const fetchAll = useCallback(async () => {
    if (hasNextPage && !isFetching) await fetchNextPage()
  }, [hasNextPage, isFetching, fetchNextPage])

  return { ...query, occurrences, fetchAll }
}
