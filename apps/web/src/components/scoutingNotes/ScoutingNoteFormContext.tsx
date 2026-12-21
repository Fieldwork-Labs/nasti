import { zodFormResolver } from "@/lib/zodFormResolver"
import { ScoutingNote } from "@nasti/common/types"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { useUpdateScoutingNote } from "@/hooks/useUpdateScoutingNote"
import useUserStore from "@/store/userStore"
import { useCollectorPersonId } from "@/hooks/useCollectorPersonId"
import { parseWkbPoint } from "@nasti/common/utils"
import { useDataItemLocationMap } from "../common/useDataItemLocationMap"

type ScoutingNoteFormData = {
  species_id: string | null
  species_uncertain: boolean
  field_name: string
  specimen_collected: boolean
  latitude: number
  longitude: number
  description: string
  person_ids: string[]
  phenology_start: number | null
  phenology_peak: number | null
  phenology_end: number | null
}

const schema = z
  .object({
    species_id: z.string().nullable(),
    species_uncertain: z.boolean(),
    field_name: z.string(),
    specimen_collected: z.boolean(),
    latitude: z
      .number({
        // Only for type issues: the schema-level error is inherited by .min/.max.
        error: (issue) =>
          issue.code !== "invalid_type"
            ? undefined
            : issue.input === undefined
              ? "Latitude is required"
              : "Latitude must be a number",
      })
      .min(-90)
      .max(90),
    longitude: z
      .number({
        // Only for type issues: the schema-level error is inherited by .min/.max.
        error: (issue) =>
          issue.code !== "invalid_type"
            ? undefined
            : issue.input === undefined
              ? "Longitude is required"
              : "Longitude must be a number",
      })
      .min(-180)
      .max(180),

    description: z.string(),
    person_ids: z.array(z.guid()).default([]),
    phenology_start: z.number().min(-100).max(100).nullable(),
    phenology_peak: z.number().min(-100).max(100).nullable(),
    phenology_end: z.number().min(-100).max(100).nullable(),
  })
  .refine(
    (data) => {
      // If species_id is not specified, field_name should be specified
      if (!data.species_id) {
        return data.field_name.trim().length > 0
      }
      return true
    },
    {
      message: "Field name is required when no species is selected",
      path: ["field_name"],
    },
  )

const useScoutingNoteForm = ({
  instance,
  tripId,
  onSuccess,
}: {
  instance?: ScoutingNote
  tripId?: string
  onSuccess: (scoutingNote: ScoutingNote) => void
}) => {
  const { organisation, user } = useUserStore()
  const [scoutingNote, setScoutingNote] = useState<ScoutingNote | undefined>(
    instance,
  )
  // The creator is recorded in created_by, so is never kept in person_ids.
  const collectorPersonId = useCollectorPersonId(
    scoutingNote?.created_by ?? user?.id,
  )

  const defaultValues = useMemo(() => {
    return scoutingNote
      ? {
          species_id: scoutingNote.species_id,
          species_uncertain: Boolean(scoutingNote.species_uncertain),
          field_name: scoutingNote.field_name ?? "",
          ...(scoutingNote?.location
            ? parseWkbPoint(scoutingNote.location)
            : {
                latitude: undefined,
                longitude: undefined,
              }),
          specimen_collected: Boolean(scoutingNote.specimen_collected),
          description: scoutingNote.description ?? "",
          person_ids: scoutingNote.person_ids ?? [],
          phenology_start: scoutingNote.phenology_start,
          phenology_peak: scoutingNote.phenology_peak,
          phenology_end: scoutingNote.phenology_end,
        }
      : {
          species_id: null,
          species_uncertain: false,
          field_name: "",
          latitude: undefined,
          longitude: undefined,
          specimen_collected: false,
          description: "",
          person_ids: [],
          phenology_start: null,
          phenology_peak: null,
          phenology_end: null,
        }
  }, [scoutingNote])

  const form = useForm<ScoutingNoteFormData>({
    defaultValues,
    resolver: zodFormResolver(schema),
    mode: "onChange",
  })

  const {
    mutateAsync: updateScoutingNote,
    isPending,
    error: updateScoutingNoteError,
  } = useUpdateScoutingNote()

  if (updateScoutingNoteError) form.setError("root", updateScoutingNoteError)

  const onSubmit = useCallback(
    async (data: ScoutingNoteFormData) => {
      if (!user || !organisation?.id) throw new Error("Not logged in")

      if (!tripId && !scoutingNote?.trip_id)
        throw new Error(
          "tripId or scoutingNote must be supplied to ScoutingNoteForm",
        )

      // type assertion safe because of check above
      const trip_id = (scoutingNote ? scoutingNote.trip_id : tripId) as string

      const { latitude, longitude, ...rest } = data
      const location = `POINT(${longitude} ${latitude})`
      const newNote = {
        ...rest,
        person_ids: rest.person_ids.filter((id) => id !== collectorPersonId),
        id: scoutingNote?.id,
        created_by: scoutingNote?.created_by ?? user.id,
        location,
        organisation_id: organisation.id,
        trip_id,
      }
      const updatedRecord = await updateScoutingNote(newNote)

      if (onSuccess && updatedRecord) {
        setScoutingNote(updatedRecord)
        form.reset(data)
        onSuccess(updatedRecord)
      }
    },
    [
      user,
      organisation,
      tripId,
      scoutingNote,
      collectorPersonId,
      updateScoutingNote,
      onSuccess,
      form,
    ],
  )

  const {
    showLocationMap,
    setShowLocationMap,
    handleSelectLocation,
    initialLocation,
  } = useDataItemLocationMap({
    form,
  })

  return {
    tripId,
    scoutingNote,
    form,
    onSubmit: form.handleSubmit(onSubmit),
    handleSelectLocation,
    initialLocation,
    showLocationMap,
    setShowLocationMap,
    isPending,
  }
}

export type ScoutingNoteFormProps = Pick<
  ReturnType<typeof useScoutingNoteForm>,
  "form" | "tripId"
>
type ScoutingNoteFormStage = "form" | "photos"

type UseScoutingNoteFormReturn = ReturnType<typeof useScoutingNoteForm>

type ScoutingNoteFormProviderProps = {
  stage: ScoutingNoteFormStage
  setStage: (stage: ScoutingNoteFormStage) => void
  scoutingNote: ScoutingNote | undefined
  close: () => void
} & UseScoutingNoteFormReturn

const ScoutingNoteFormContext = createContext<
  ScoutingNoteFormProviderProps | undefined
>(undefined)

export const useScoutingNoteFormContext = () => {
  const context = useContext(ScoutingNoteFormContext)
  if (!context) {
    throw new Error(
      "useScoutingNoteFormContext must be used within a ScoutingNoteFormProvider",
    )
  }
  return context
}

export const ScoutingNoteFormProvider = ({
  stage,
  setStage,
  close,
  children,
  tripId,
  instance,
}: {
  instance?: ScoutingNote
  tripId?: string
  stage: ScoutingNoteFormStage
  setStage: (stage: ScoutingNoteFormStage) => void
  close: () => void
  children: React.ReactNode
}) => {
  const {
    onSubmit,
    isPending,
    form,
    scoutingNote,
    showLocationMap,
    setShowLocationMap,
    handleSelectLocation,
    initialLocation,
  } = useScoutingNoteForm({
    tripId,
    instance,
    // when editing, the footer buttons decide what happens next
    onSuccess: (_) => {
      if (!instance) setStage("photos")
    },
  })

  useEffect(() => {
    return () => form.reset()
  }, [form])

  return (
    <ScoutingNoteFormContext.Provider
      value={{
        stage,
        setStage,
        close,
        onSubmit,
        scoutingNote,
        showLocationMap,
        setShowLocationMap,
        handleSelectLocation,
        initialLocation,
        isPending,
        form,
        tripId,
      }}
    >
      {children}
    </ScoutingNoteFormContext.Provider>
  )
}
