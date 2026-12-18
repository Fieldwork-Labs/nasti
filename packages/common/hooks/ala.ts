// The ALA client and hooks now come from @fieldworklabs/ala-ts. These
// re-exports keep the names that `@nasti/common/hooks` exported before.
export type {
  AlaSpeciesSearchResult,
  SpeciesDetail,
} from "@fieldworklabs/ala-ts"
export {
  useALASpeciesDetail,
  useALASpeciesOccurrences,
  useALASpeciesSearch,
} from "@fieldworklabs/ala-ts/react"
export * from "./useALAImage"
export * from "./useALAOccurrencesByLocation"
