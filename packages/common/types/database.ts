export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      batch_cleaning: {
        Row: {
          cleaning_notes: string | null
          created_at: string | null
          created_by: string | null
          duration: string | null
          id: string
          input_batch_id: string | null
          input_sub_batch_id: string | null
          is_cleaned: boolean
          material_notes: string | null
          material_subtype: string | null
          material_type: string[] | null
          organisation_id: string
          worker_ids: string[]
        }
        Insert: {
          cleaning_notes?: string | null
          created_at?: string | null
          created_by?: string | null
          duration?: string | null
          id?: string
          input_batch_id?: string | null
          input_sub_batch_id?: string | null
          is_cleaned?: boolean
          material_notes?: string | null
          material_subtype?: string | null
          material_type?: string[] | null
          organisation_id: string
          worker_ids?: string[]
        }
        Update: {
          cleaning_notes?: string | null
          created_at?: string | null
          created_by?: string | null
          duration?: string | null
          id?: string
          input_batch_id?: string | null
          input_sub_batch_id?: string | null
          is_cleaned?: boolean
          material_notes?: string | null
          material_subtype?: string | null
          material_type?: string[] | null
          organisation_id?: string
          worker_ids?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "batch_cleaning_input_batch_id_fkey"
            columns: ["input_batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_cleaning_input_batch_id_fkey"
            columns: ["input_batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_cleaning_input_batch_id_fkey"
            columns: ["input_batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_cleaning_input_sub_batch_id_fkey"
            columns: ["input_sub_batch_id"]
            isOneToOne: false
            referencedRelation: "active_sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_cleaning_input_sub_batch_id_fkey"
            columns: ["input_sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_cleaning_input_sub_batch_id_fkey"
            columns: ["input_sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_cleaning_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      batch_cleaning_output: {
        Row: {
          cleaning_id: string
          id: string
          material_type: string
          output_batch_id: string
          quality: string
          weight_grams: number
        }
        Insert: {
          cleaning_id: string
          id?: string
          material_type: string
          output_batch_id: string
          quality: string
          weight_grams: number
        }
        Update: {
          cleaning_id?: string
          id?: string
          material_type?: string
          output_batch_id?: string
          quality?: string
          weight_grams?: number
        }
        Relationships: [
          {
            foreignKeyName: "batch_cleaning_output_cleaning_id_fkey"
            columns: ["cleaning_id"]
            isOneToOne: false
            referencedRelation: "batch_cleaning"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_cleaning_output_output_batch_id_fkey"
            columns: ["output_batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_cleaning_output_output_batch_id_fkey"
            columns: ["output_batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_cleaning_output_output_batch_id_fkey"
            columns: ["output_batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      batch_cleaning_photo: {
        Row: {
          caption: string | null
          cleaning_id: string
          id: string
          organisation_id: string
          stage: string
          uploaded_at: string
          uploaded_by: string | null
          url: string
        }
        Insert: {
          caption?: string | null
          cleaning_id: string
          id?: string
          organisation_id: string
          stage: string
          uploaded_at?: string
          uploaded_by?: string | null
          url: string
        }
        Update: {
          caption?: string | null
          cleaning_id?: string
          id?: string
          organisation_id?: string
          stage?: string
          uploaded_at?: string
          uploaded_by?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "batch_cleaning_photo_cleaning_id_fkey"
            columns: ["cleaning_id"]
            isOneToOne: false
            referencedRelation: "batch_cleaning"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_cleaning_photo_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      batch_custody: {
        Row: {
          batch_id: string
          id: string
          notes: string | null
          organisation_id: string
          previous_organisation_id: string | null
          received_at: string
          transferred_by: string | null
        }
        Insert: {
          batch_id: string
          id?: string
          notes?: string | null
          organisation_id: string
          previous_organisation_id?: string | null
          received_at?: string
          transferred_by?: string | null
        }
        Update: {
          batch_id?: string
          id?: string
          notes?: string | null
          organisation_id?: string
          previous_organisation_id?: string | null
          received_at?: string
          transferred_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "batch_custody_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_custody_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_custody_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_custody_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_custody_previous_organisation_id_fkey"
            columns: ["previous_organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      batch_merges: {
        Row: {
          created_at: string | null
          id: string
          merged_batch_id: string
          source_batch_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          merged_batch_id: string
          source_batch_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          merged_batch_id?: string
          source_batch_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "batch_merges_merged_batch_id_fkey"
            columns: ["merged_batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_merges_merged_batch_id_fkey"
            columns: ["merged_batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_merges_merged_batch_id_fkey"
            columns: ["merged_batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_merges_source_batch_id_fkey"
            columns: ["source_batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_merges_source_batch_id_fkey"
            columns: ["source_batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_merges_source_batch_id_fkey"
            columns: ["source_batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      batch_splits: {
        Row: {
          child_batch_id: string
          created_at: string | null
          id: string
          parent_batch_id: string
        }
        Insert: {
          child_batch_id: string
          created_at?: string | null
          id?: string
          parent_batch_id: string
        }
        Update: {
          child_batch_id?: string
          created_at?: string | null
          id?: string
          parent_batch_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "batch_splits_child_batch_id_fkey"
            columns: ["child_batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_splits_child_batch_id_fkey"
            columns: ["child_batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_splits_child_batch_id_fkey"
            columns: ["child_batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_splits_parent_batch_id_fkey"
            columns: ["parent_batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_splits_parent_batch_id_fkey"
            columns: ["parent_batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_splits_parent_batch_id_fkey"
            columns: ["parent_batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      batch_storage: {
        Row: {
          batch_id: string
          created_at: string
          id: string
          location_id: string
          moved_out_at: string | null
          notes: string | null
          stored_at: string | null
          sub_batch_id: string
        }
        Insert: {
          batch_id: string
          created_at?: string
          id?: string
          location_id: string
          moved_out_at?: string | null
          notes?: string | null
          stored_at?: string | null
          sub_batch_id: string
        }
        Update: {
          batch_id?: string
          created_at?: string
          id?: string
          location_id?: string
          moved_out_at?: string | null
          notes?: string | null
          stored_at?: string | null
          sub_batch_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "batch_storage_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_storage_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_storage_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_storage_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "storage_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_storage_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "active_sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_storage_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_storage_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_storage_sub_batch_matches_batch_fkey"
            columns: ["sub_batch_id", "batch_id"]
            isOneToOne: false
            referencedRelation: "active_sub_batches"
            referencedColumns: ["id", "batch_id"]
          },
          {
            foreignKeyName: "batch_storage_sub_batch_matches_batch_fkey"
            columns: ["sub_batch_id", "batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batches"
            referencedColumns: ["id", "batch_id"]
          },
        ]
      }
      batch_testing_assignment: {
        Row: {
          assigned_at: string
          assigned_by_org_id: string
          assigned_to_org_id: string
          batch_id: string
          closed_at: string | null
          completed_at: string | null
          id: string
          outbound_transfer_item_id: string
          outcome: string | null
          sub_batch_id: string
          work_closed_at: string | null
          work_closed_by: string | null
          work_status: string | null
          work_status_note: string | null
        }
        Insert: {
          assigned_at?: string
          assigned_by_org_id: string
          assigned_to_org_id: string
          batch_id: string
          closed_at?: string | null
          completed_at?: string | null
          id?: string
          outbound_transfer_item_id: string
          outcome?: string | null
          sub_batch_id: string
          work_closed_at?: string | null
          work_closed_by?: string | null
          work_status?: string | null
          work_status_note?: string | null
        }
        Update: {
          assigned_at?: string
          assigned_by_org_id?: string
          assigned_to_org_id?: string
          batch_id?: string
          closed_at?: string | null
          completed_at?: string | null
          id?: string
          outbound_transfer_item_id?: string
          outcome?: string | null
          sub_batch_id?: string
          work_closed_at?: string | null
          work_closed_by?: string | null
          work_status?: string | null
          work_status_note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "batch_testing_assignment_assigned_by_org_fkey"
            columns: ["assigned_by_org_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_testing_assignment_assigned_to_org_fkey"
            columns: ["assigned_to_org_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_testing_assignment_batch_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_testing_assignment_batch_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_testing_assignment_batch_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_testing_assignment_sub_batch_matches_batch_fkey"
            columns: ["sub_batch_id", "batch_id"]
            isOneToOne: false
            referencedRelation: "active_sub_batches"
            referencedColumns: ["id", "batch_id"]
          },
          {
            foreignKeyName: "batch_testing_assignment_sub_batch_matches_batch_fkey"
            columns: ["sub_batch_id", "batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batches"
            referencedColumns: ["id", "batch_id"]
          },
          {
            foreignKeyName: "batch_testing_assignment_transfer_item_matches_bag_fkey"
            columns: ["outbound_transfer_item_id", "sub_batch_id", "batch_id"]
            isOneToOne: false
            referencedRelation: "seed_transfer_item"
            referencedColumns: ["id", "sub_batch_id", "batch_id"]
          },
        ]
      }
      batch_testing_assignment_return_item: {
        Row: {
          assignment_id: string
          created_at: string
          transfer_item_id: string
        }
        Insert: {
          assignment_id: string
          created_at?: string
          transfer_item_id: string
        }
        Update: {
          assignment_id?: string
          created_at?: string
          transfer_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "batch_testing_assignment_return_item_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "batch_testing_assignment"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_testing_assignment_return_item_transfer_item_id_fkey"
            columns: ["transfer_item_id"]
            isOneToOne: false
            referencedRelation: "seed_transfer_item"
            referencedColumns: ["id"]
          },
        ]
      }
      batch_testing_assignment_status_audit: {
        Row: {
          actor_id: string
          assignment_id: string
          id: string
          new_work_status: string
          note: string | null
          old_work_status: string | null
          recorded_at: string
        }
        Insert: {
          actor_id: string
          assignment_id: string
          id?: string
          new_work_status: string
          note?: string | null
          old_work_status?: string | null
          recorded_at?: string
        }
        Update: {
          actor_id?: string
          assignment_id?: string
          id?: string
          new_work_status?: string
          note?: string | null
          old_work_status?: string | null
          recorded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "batch_testing_assignment_status_audit_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "batch_testing_assignment"
            referencedColumns: ["id"]
          },
        ]
      }
      batch_weight_adjustments: {
        Row: {
          corrects_adjustment_id: string | null
          created_at: string | null
          created_by: string | null
          id: string
          kind: Database["public"]["Enums"]["batch_weight_adjustment_kind"]
          lineage_operation_id: string | null
          reason: string
          sub_batch_id: string
          test_id: string | null
          transfer_item_id: string | null
          weight_grams: number
        }
        Insert: {
          corrects_adjustment_id?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["batch_weight_adjustment_kind"]
          lineage_operation_id?: string | null
          reason: string
          sub_batch_id: string
          test_id?: string | null
          transfer_item_id?: string | null
          weight_grams: number
        }
        Update: {
          corrects_adjustment_id?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["batch_weight_adjustment_kind"]
          lineage_operation_id?: string | null
          reason?: string
          sub_batch_id?: string
          test_id?: string | null
          transfer_item_id?: string | null
          weight_grams?: number
        }
        Relationships: [
          {
            foreignKeyName: "batch_weight_adjustments_corrects_adjustment_id_fkey"
            columns: ["corrects_adjustment_id"]
            isOneToOne: false
            referencedRelation: "batch_weight_adjustments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_weight_adjustments_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "active_sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_weight_adjustments_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_weight_adjustments_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_weight_adjustments_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_weight_adjustments_transfer_item_id_fkey"
            columns: ["transfer_item_id"]
            isOneToOne: false
            referencedRelation: "seed_transfer_item"
            referencedColumns: ["id"]
          },
        ]
      }
      batches: {
        Row: {
          code: string | null
          collection_id: string | null
          created_at: string | null
          id: string
          notes: string | null
          organisation_id: string
          received_transfer_item_id: string | null
          source_collection_code: string | null
          source_collection_year: number | null
          source_ibra_code: string | null
          species_id: string | null
          weight_grams: number | null
        }
        Insert: {
          code?: string | null
          collection_id?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          organisation_id: string
          received_transfer_item_id?: string | null
          source_collection_code?: string | null
          source_collection_year?: number | null
          source_ibra_code?: string | null
          species_id?: string | null
          weight_grams?: number | null
        }
        Update: {
          code?: string | null
          collection_id?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          organisation_id?: string
          received_transfer_item_id?: string | null
          source_collection_code?: string | null
          source_collection_year?: number | null
          source_ibra_code?: string | null
          species_id?: string | null
          weight_grams?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "batches_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collection"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batches_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "obfuscated_collection_data"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batches_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batches_received_transfer_item_id_fkey"
            columns: ["received_transfer_item_id"]
            isOneToOne: false
            referencedRelation: "seed_transfer_item"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batches_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "species"
            referencedColumns: ["id"]
          },
        ]
      }
      collection: {
        Row: {
          code: string | null
          collected_by: string
          collected_on: string
          created_at: string
          created_by: string | null
          description: string | null
          duration: string | null
          field_name: string | null
          id: string
          location: unknown
          material_type: string[]
          organisation_id: string | null
          person_ids: string[]
          phenology_end: number | null
          phenology_peak: number | null
          phenology_start: number | null
          species_id: string | null
          species_uncertain: boolean
          specimen_collected: boolean | null
          trip_id: string | null
        }
        Insert: {
          code?: string | null
          collected_by: string
          collected_on?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          duration?: string | null
          field_name?: string | null
          id?: string
          location?: unknown
          material_type?: string[]
          organisation_id?: string | null
          person_ids?: string[]
          phenology_end?: number | null
          phenology_peak?: number | null
          phenology_start?: number | null
          species_id?: string | null
          species_uncertain?: boolean
          specimen_collected?: boolean | null
          trip_id?: string | null
        }
        Update: {
          code?: string | null
          collected_by?: string
          collected_on?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          duration?: string | null
          field_name?: string | null
          id?: string
          location?: unknown
          material_type?: string[]
          organisation_id?: string | null
          person_ids?: string[]
          phenology_end?: number | null
          phenology_peak?: number | null
          phenology_start?: number | null
          species_id?: string | null
          species_uncertain?: boolean
          specimen_collected?: boolean | null
          trip_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "collection_company_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "species"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trip"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_audio: {
        Row: {
          caption: string | null
          collection_id: string
          duration_ms: number | null
          id: string
          mime_type: string
          uploaded_at: string | null
          url: string
        }
        Insert: {
          caption?: string | null
          collection_id: string
          duration_ms?: number | null
          id?: string
          mime_type: string
          uploaded_at?: string | null
          url: string
        }
        Update: {
          caption?: string | null
          collection_id?: string
          duration_ms?: number | null
          id?: string
          mime_type?: string
          uploaded_at?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_audio_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collection"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_audio_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "obfuscated_collection_data"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_containers: {
        Row: {
          amount: number | null
          collection_id: string
          container_id: string
          created_at: string
          id: string
        }
        Insert: {
          amount?: number | null
          collection_id: string
          container_id: string
          created_at?: string
          id?: string
        }
        Update: {
          amount?: number | null
          collection_id?: string
          container_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_containers_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collection"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_containers_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "obfuscated_collection_data"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_containers_container_id_fkey"
            columns: ["container_id"]
            isOneToOne: false
            referencedRelation: "containers"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_photo: {
        Row: {
          caption: string | null
          collection_id: string
          id: string
          uploaded_at: string | null
          url: string
        }
        Insert: {
          caption?: string | null
          collection_id: string
          id?: string
          uploaded_at?: string | null
          url: string
        }
        Update: {
          caption?: string | null
          collection_id?: string
          id?: string
          uploaded_at?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_photo_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collection"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_photo_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "obfuscated_collection_data"
            referencedColumns: ["id"]
          },
        ]
      }
      containers: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name: string
          organisation_id: string
          purpose: Database["public"]["Enums"]["container_purpose"]
        }
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          name: string
          organisation_id: string
          purpose: Database["public"]["Enums"]["container_purpose"]
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          organisation_id?: string
          purpose?: Database["public"]["Enums"]["container_purpose"]
        }
        Relationships: [
          {
            foreignKeyName: "containers_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      ibra_regions: {
        Row: {
          code: string | null
          created_at: string | null
          geom_high: unknown
          geom_low: unknown
          geom_medium: unknown
          id: number
          name: string | null
          properties: Json | null
          updated_at: string | null
        }
        Insert: {
          code?: string | null
          created_at?: string | null
          geom_high?: unknown
          geom_low?: unknown
          geom_medium?: unknown
          id?: number
          name?: string | null
          properties?: Json | null
          updated_at?: string | null
        }
        Update: {
          code?: string | null
          created_at?: string | null
          geom_high?: unknown
          geom_low?: unknown
          geom_medium?: unknown
          id?: number
          name?: string | null
          properties?: Json | null
          updated_at?: string | null
        }
        Relationships: []
      }
      invitation: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string | null
          id: string
          invited_by: string
          name: string | null
          organisation_id: string
          organisation_name: string | null
          permissions: Database["public"]["Enums"]["org_permission"][]
          role: Database["public"]["Enums"]["org_user_types"]
          token: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at?: string | null
          id?: string
          invited_by: string
          name?: string | null
          organisation_id: string
          organisation_name?: string | null
          permissions?: Database["public"]["Enums"]["org_permission"][]
          role?: Database["public"]["Enums"]["org_user_types"]
          token?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string | null
          id?: string
          invited_by?: string
          name?: string | null
          organisation_id?: string
          organisation_name?: string | null
          permissions?: Database["public"]["Enums"]["org_permission"][]
          role?: Database["public"]["Enums"]["org_user_types"]
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitation_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      org_user: {
        Row: {
          id: string
          is_active: boolean
          joined_at: string | null
          organisation_id: string
          permissions: Database["public"]["Enums"]["org_permission"][]
          role: Database["public"]["Enums"]["org_user_types"]
          user_id: string
        }
        Insert: {
          id?: string
          is_active?: boolean
          joined_at?: string | null
          organisation_id: string
          permissions?: Database["public"]["Enums"]["org_permission"][]
          role: Database["public"]["Enums"]["org_user_types"]
          user_id: string
        }
        Update: {
          id?: string
          is_active?: boolean
          joined_at?: string | null
          organisation_id?: string
          permissions?: Database["public"]["Enums"]["org_permission"][]
          role?: Database["public"]["Enums"]["org_user_types"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_user_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      organisation: {
        Row: {
          accepts_transfers: boolean
          contact_address: string | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          id: string
          is_testing_provider: boolean
          name: string
          owner_id: string
        }
        Insert: {
          accepts_transfers?: boolean
          contact_address?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          is_testing_provider?: boolean
          name: string
          owner_id: string
        }
        Update: {
          accepts_transfers?: boolean
          contact_address?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          is_testing_provider?: boolean
          name?: string
          owner_id?: string
        }
        Relationships: []
      }
      organisation_link: {
        Row: {
          created_at: string
          created_by: string
          id: string
          kind: Database["public"]["Enums"]["organisation_link_kind"]
          provider_org_id: string
          requesting_org_id: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          kind?: Database["public"]["Enums"]["organisation_link_kind"]
          provider_org_id: string
          requesting_org_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          kind?: Database["public"]["Enums"]["organisation_link_kind"]
          provider_org_id?: string
          requesting_org_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organisation_link_provider_fkey"
            columns: ["provider_org_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organisation_link_requester_fkey"
            columns: ["requesting_org_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      organisation_link_request: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          cancelled_at: string | null
          created_at: string
          created_by: string
          declined_at: string | null
          declined_by: string | null
          id: string
          kind: Database["public"]["Enums"]["organisation_link_kind"]
          provider_org_id: string
          requesting_org_id: string
        }
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          cancelled_at?: string | null
          created_at?: string
          created_by: string
          declined_at?: string | null
          declined_by?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["organisation_link_kind"]
          provider_org_id: string
          requesting_org_id: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          cancelled_at?: string | null
          created_at?: string
          created_by?: string
          declined_at?: string | null
          declined_by?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["organisation_link_kind"]
          provider_org_id?: string
          requesting_org_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organisation_link_request_provider_fkey"
            columns: ["provider_org_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organisation_link_request_requester_fkey"
            columns: ["requesting_org_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      ownership_transfer: {
        Row: {
          created_at: string
          created_by: string
          id: string
          link_request_id: string | null
          notes: string | null
          recipient_org_id: string
          request_fingerprint: Json
          request_id: string
          resolved_at: string | null
          resolved_by: string | null
          sender_org_id: string
          status: string
          transfer_event_id: string | null
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          link_request_id?: string | null
          notes?: string | null
          recipient_org_id: string
          request_fingerprint: Json
          request_id: string
          resolved_at?: string | null
          resolved_by?: string | null
          sender_org_id: string
          status?: string
          transfer_event_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          link_request_id?: string | null
          notes?: string | null
          recipient_org_id?: string
          request_fingerprint?: Json
          request_id?: string
          resolved_at?: string | null
          resolved_by?: string | null
          sender_org_id?: string
          status?: string
          transfer_event_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ownership_transfer_link_request_id_fkey"
            columns: ["link_request_id"]
            isOneToOne: false
            referencedRelation: "organisation_link_request"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_transfer_recipient_org_id_fkey"
            columns: ["recipient_org_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_transfer_sender_org_id_fkey"
            columns: ["sender_org_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_transfer_transfer_event_id_fkey"
            columns: ["transfer_event_id"]
            isOneToOne: false
            referencedRelation: "seed_transfer_event"
            referencedColumns: ["id"]
          },
        ]
      }
      ownership_transfer_item: {
        Row: {
          created_at: string
          id: string
          received_batch_id: string | null
          received_sub_batch_id: string | null
          seed_transfer_item_id: string | null
          sub_batch_id: string
          transfer_id: string
          weight_grams: number
        }
        Insert: {
          created_at?: string
          id?: string
          received_batch_id?: string | null
          received_sub_batch_id?: string | null
          seed_transfer_item_id?: string | null
          sub_batch_id: string
          transfer_id: string
          weight_grams: number
        }
        Update: {
          created_at?: string
          id?: string
          received_batch_id?: string | null
          received_sub_batch_id?: string | null
          seed_transfer_item_id?: string | null
          sub_batch_id?: string
          transfer_id?: string
          weight_grams?: number
        }
        Relationships: [
          {
            foreignKeyName: "ownership_transfer_item_received_batch_id_fkey"
            columns: ["received_batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_transfer_item_received_batch_id_fkey"
            columns: ["received_batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_transfer_item_received_batch_id_fkey"
            columns: ["received_batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_transfer_item_received_sub_batch_id_fkey"
            columns: ["received_sub_batch_id"]
            isOneToOne: false
            referencedRelation: "active_sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_transfer_item_received_sub_batch_id_fkey"
            columns: ["received_sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_transfer_item_received_sub_batch_id_fkey"
            columns: ["received_sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_transfer_item_seed_transfer_item_id_fkey"
            columns: ["seed_transfer_item_id"]
            isOneToOne: false
            referencedRelation: "seed_transfer_item"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_transfer_item_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "active_sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_transfer_item_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_transfer_item_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_transfer_item_transfer_id_fkey"
            columns: ["transfer_id"]
            isOneToOne: false
            referencedRelation: "ownership_transfer"
            referencedColumns: ["id"]
          },
        ]
      }
      ownership_transfer_storage_snapshot: {
        Row: {
          created_at: string
          duration: string
          ended_at: string
          hop: number
          id: string
          ownership_transfer_item_id: string
          started_at: string
        }
        Insert: {
          created_at?: string
          duration: string
          ended_at: string
          hop: number
          id?: string
          ownership_transfer_item_id: string
          started_at: string
        }
        Update: {
          created_at?: string
          duration?: string
          ended_at?: string
          hop?: number
          id?: string
          ownership_transfer_item_id?: string
          started_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ownership_transfer_storage_snap_ownership_transfer_item_id_fkey"
            columns: ["ownership_transfer_item_id"]
            isOneToOne: false
            referencedRelation: "ownership_transfer_item"
            referencedColumns: ["id"]
          },
        ]
      }
      ownership_transfer_test_snapshot: {
        Row: {
          created_at: string
          hop: number
          id: string
          ownership_transfer_item_id: string
          performed_by_organisation_id: string | null
          quality_test_type: string | null
          result: Json | null
          source_test_id: string
          statistics: Json | null
          tested_at: string | null
          type: string
        }
        Insert: {
          created_at?: string
          hop: number
          id?: string
          ownership_transfer_item_id: string
          performed_by_organisation_id?: string | null
          quality_test_type?: string | null
          result?: Json | null
          source_test_id: string
          statistics?: Json | null
          tested_at?: string | null
          type: string
        }
        Update: {
          created_at?: string
          hop?: number
          id?: string
          ownership_transfer_item_id?: string
          performed_by_organisation_id?: string | null
          quality_test_type?: string | null
          result?: Json | null
          source_test_id?: string
          statistics?: Json | null
          tested_at?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "ownership_transfer_test_snaps_performed_by_organisation_id_fkey"
            columns: ["performed_by_organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_transfer_test_snapsho_ownership_transfer_item_id_fkey"
            columns: ["ownership_transfer_item_id"]
            isOneToOne: false
            referencedRelation: "ownership_transfer_item"
            referencedColumns: ["id"]
          },
        ]
      }
      person: {
        Row: {
          created_at: string
          display_name: string
          email: string | null
          id: string
          is_active: boolean
          job_role: string | null
          organisation_id: string
          personnel_id: string | null
          source_type: Database["public"]["Enums"]["person_source_type"]
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          display_name: string
          email?: string | null
          id?: string
          is_active?: boolean
          job_role?: string | null
          organisation_id: string
          personnel_id?: string | null
          source_type: Database["public"]["Enums"]["person_source_type"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string
          email?: string | null
          id?: string
          is_active?: boolean
          job_role?: string | null
          organisation_id?: string
          personnel_id?: string | null
          source_type?: Database["public"]["Enums"]["person_source_type"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "person_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "person_personnel_id_fkey"
            columns: ["personnel_id"]
            isOneToOne: false
            referencedRelation: "personnel"
            referencedColumns: ["id"]
          },
        ]
      }
      personnel: {
        Row: {
          created_at: string
          email: string | null
          id: string
          is_active: boolean
          job_role: string | null
          name: string
          organisation_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          job_role?: string | null
          name: string
          organisation_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          job_role?: string | null
          name?: string
          organisation_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "personnel_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      scouting_notes: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          field_name: string | null
          id: string
          location: unknown
          organisation_id: string | null
          person_ids: string[]
          phenology_end: number | null
          phenology_peak: number | null
          phenology_start: number | null
          species_id: string | null
          species_uncertain: boolean
          specimen_collected: boolean | null
          trip_id: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          field_name?: string | null
          id?: string
          location?: unknown
          organisation_id?: string | null
          person_ids?: string[]
          phenology_end?: number | null
          phenology_peak?: number | null
          phenology_start?: number | null
          species_id?: string | null
          species_uncertain?: boolean
          specimen_collected?: boolean | null
          trip_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          field_name?: string | null
          id?: string
          location?: unknown
          organisation_id?: string | null
          person_ids?: string[]
          phenology_end?: number | null
          phenology_peak?: number | null
          phenology_start?: number | null
          species_id?: string | null
          species_uncertain?: boolean
          specimen_collected?: boolean | null
          trip_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scouting_notes_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scouting_notes_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "species"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scouting_notes_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trip"
            referencedColumns: ["id"]
          },
        ]
      }
      scouting_notes_audio: {
        Row: {
          caption: string | null
          duration_ms: number | null
          id: string
          mime_type: string
          scouting_notes_id: string
          uploaded_at: string | null
          url: string
        }
        Insert: {
          caption?: string | null
          duration_ms?: number | null
          id?: string
          mime_type: string
          scouting_notes_id: string
          uploaded_at?: string | null
          url: string
        }
        Update: {
          caption?: string | null
          duration_ms?: number | null
          id?: string
          mime_type?: string
          scouting_notes_id?: string
          uploaded_at?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "scouting_notes_audio_scouting_notes_id_fkey"
            columns: ["scouting_notes_id"]
            isOneToOne: false
            referencedRelation: "scouting_notes"
            referencedColumns: ["id"]
          },
        ]
      }
      scouting_notes_photos: {
        Row: {
          caption: string | null
          id: string
          scouting_notes_id: string
          uploaded_at: string | null
          url: string
        }
        Insert: {
          caption?: string | null
          id?: string
          scouting_notes_id: string
          uploaded_at?: string | null
          url: string
        }
        Update: {
          caption?: string | null
          id?: string
          scouting_notes_id?: string
          uploaded_at?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "scouting_notes_photo_scouting_notes_id_fkey"
            columns: ["scouting_notes_id"]
            isOneToOne: false
            referencedRelation: "scouting_notes"
            referencedColumns: ["id"]
          },
        ]
      }
      seed_transfer_event: {
        Row: {
          corrects_event_id: string | null
          effective_at: string
          id: string
          kind: Database["public"]["Enums"]["seed_transfer_event_kind"]
          reason: string | null
          recipient_org_id: string
          recorded_at: string
          recorded_by: string
          reverses_event_id: string | null
          sender_org_id: string
        }
        Insert: {
          corrects_event_id?: string | null
          effective_at?: string
          id?: string
          kind: Database["public"]["Enums"]["seed_transfer_event_kind"]
          reason?: string | null
          recipient_org_id: string
          recorded_at?: string
          recorded_by: string
          reverses_event_id?: string | null
          sender_org_id: string
        }
        Update: {
          corrects_event_id?: string | null
          effective_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["seed_transfer_event_kind"]
          reason?: string | null
          recipient_org_id?: string
          recorded_at?: string
          recorded_by?: string
          reverses_event_id?: string | null
          sender_org_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seed_transfer_event_corrects_event_id_fkey"
            columns: ["corrects_event_id"]
            isOneToOne: false
            referencedRelation: "seed_transfer_event"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seed_transfer_event_recipient_org_id_fkey"
            columns: ["recipient_org_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seed_transfer_event_reverses_event_id_fkey"
            columns: ["reverses_event_id"]
            isOneToOne: false
            referencedRelation: "seed_transfer_event"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seed_transfer_event_sender_org_id_fkey"
            columns: ["sender_org_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      seed_transfer_item: {
        Row: {
          batch_id: string
          id: string
          owner_org_id: string
          sub_batch_id: string
          transfer_event_id: string
          weight_grams: number
        }
        Insert: {
          batch_id: string
          id?: string
          owner_org_id: string
          sub_batch_id: string
          transfer_event_id: string
          weight_grams: number
        }
        Update: {
          batch_id?: string
          id?: string
          owner_org_id?: string
          sub_batch_id?: string
          transfer_event_id?: string
          weight_grams?: number
        }
        Relationships: [
          {
            foreignKeyName: "seed_transfer_item_bag_matches_batch_fkey"
            columns: ["sub_batch_id", "batch_id"]
            isOneToOne: false
            referencedRelation: "active_sub_batches"
            referencedColumns: ["id", "batch_id"]
          },
          {
            foreignKeyName: "seed_transfer_item_bag_matches_batch_fkey"
            columns: ["sub_batch_id", "batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batches"
            referencedColumns: ["id", "batch_id"]
          },
          {
            foreignKeyName: "seed_transfer_item_owner_org_id_fkey"
            columns: ["owner_org_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seed_transfer_item_transfer_event_id_fkey"
            columns: ["transfer_event_id"]
            isOneToOne: false
            referencedRelation: "seed_transfer_event"
            referencedColumns: ["id"]
          },
        ]
      }
      spatial_ref_sys: {
        Row: {
          auth_name: string | null
          auth_srid: number | null
          proj4text: string | null
          srid: number
          srtext: string | null
        }
        Insert: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid: number
          srtext?: string | null
        }
        Update: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid?: number
          srtext?: string | null
        }
        Relationships: []
      }
      species: {
        Row: {
          ala_guid: string | null
          created_at: string
          description: string | null
          id: string
          indigenous_name: string | null
          name: string
          organisation_id: string
        }
        Insert: {
          ala_guid?: string | null
          created_at?: string
          description?: string | null
          id?: string
          indigenous_name?: string | null
          name: string
          organisation_id: string
        }
        Update: {
          ala_guid?: string | null
          created_at?: string
          description?: string | null
          id?: string
          indigenous_name?: string | null
          name?: string
          organisation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_species_organisation"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      species_photo: {
        Row: {
          caption: string | null
          display_order: number
          id: string
          organisation_id: string
          source_reference: string | null
          source_type: string
          species_id: string
          uploaded_at: string | null
          url: string
        }
        Insert: {
          caption?: string | null
          display_order?: number
          id?: string
          organisation_id: string
          source_reference?: string | null
          source_type: string
          species_id: string
          uploaded_at?: string | null
          url: string
        }
        Update: {
          caption?: string | null
          display_order?: number
          id?: string
          organisation_id?: string
          source_reference?: string | null
          source_type?: string
          species_id?: string
          uploaded_at?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "species_photo_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "species_photo_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "species"
            referencedColumns: ["id"]
          },
        ]
      }
      storage_locations: {
        Row: {
          active: boolean
          created_at: string | null
          description: string | null
          id: string
          name: string
          organisation_id: string
        }
        Insert: {
          active?: boolean
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          organisation_id: string
        }
        Update: {
          active?: boolean
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          organisation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "storage_locations_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      sub_batch_lineage: {
        Row: {
          created_at: string
          created_by: string | null
          derived_sub_batch_id: string
          id: string
          operation_id: string
          operation_kind: Database["public"]["Enums"]["sub_batch_lineage_operation_kind"]
          source_sub_batch_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          derived_sub_batch_id: string
          id?: string
          operation_id: string
          operation_kind: Database["public"]["Enums"]["sub_batch_lineage_operation_kind"]
          source_sub_batch_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          derived_sub_batch_id?: string
          id?: string
          operation_id?: string
          operation_kind?: Database["public"]["Enums"]["sub_batch_lineage_operation_kind"]
          source_sub_batch_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sub_batch_lineage_derived_sub_batch_id_fkey"
            columns: ["derived_sub_batch_id"]
            isOneToOne: false
            referencedRelation: "active_sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batch_lineage_derived_sub_batch_id_fkey"
            columns: ["derived_sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batch_lineage_derived_sub_batch_id_fkey"
            columns: ["derived_sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batch_lineage_source_sub_batch_id_fkey"
            columns: ["source_sub_batch_id"]
            isOneToOne: false
            referencedRelation: "active_sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batch_lineage_source_sub_batch_id_fkey"
            columns: ["source_sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batch_lineage_source_sub_batch_id_fkey"
            columns: ["source_sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      sub_batch_reservation: {
        Row: {
          created_at: string
          sub_batch_id: string
          transfer_id: string
        }
        Insert: {
          created_at?: string
          sub_batch_id: string
          transfer_id: string
        }
        Update: {
          created_at?: string
          sub_batch_id?: string
          transfer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sub_batch_reservation_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: true
            referencedRelation: "active_sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batch_reservation_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: true
            referencedRelation: "sub_batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batch_reservation_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: true
            referencedRelation: "sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batch_reservation_transfer_id_fkey"
            columns: ["transfer_id"]
            isOneToOne: false
            referencedRelation: "ownership_transfer"
            referencedColumns: ["id"]
          },
        ]
      }
      sub_batches: {
        Row: {
          batch_id: string
          container_id: string | null
          created_at: string | null
          held_by_org_id: string
          id: string
          notes: string | null
          weight_grams: number
        }
        Insert: {
          batch_id: string
          container_id?: string | null
          created_at?: string | null
          held_by_org_id: string
          id?: string
          notes?: string | null
          weight_grams: number
        }
        Update: {
          batch_id?: string
          container_id?: string | null
          created_at?: string | null
          held_by_org_id?: string
          id?: string
          notes?: string | null
          weight_grams?: number
        }
        Relationships: [
          {
            foreignKeyName: "sub_batches_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batches_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batches_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batches_container_id_fkey"
            columns: ["container_id"]
            isOneToOne: false
            referencedRelation: "containers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batches_held_by_org_id_fkey"
            columns: ["held_by_org_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      tests: {
        Row: {
          batch_id: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          performed_by_organisation_id: string | null
          result: Json | null
          statistics: Json | null
          sub_batch_id: string
          tested_at: string | null
          tested_by: string | null
          type: string
        }
        Insert: {
          batch_id: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          performed_by_organisation_id?: string | null
          result?: Json | null
          statistics?: Json | null
          sub_batch_id: string
          tested_at?: string | null
          tested_by?: string | null
          type: string
        }
        Update: {
          batch_id?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          performed_by_organisation_id?: string | null
          result?: Json | null
          statistics?: Json | null
          sub_batch_id?: string
          tested_at?: string | null
          tested_by?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "tests_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tests_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tests_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tests_performed_by_organisation_id_fkey"
            columns: ["performed_by_organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tests_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "active_sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tests_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tests_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      treatments: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          input_batch_id: string | null
          notes: string | null
          organisation_id: string
          output_batch_id: string
          quality_assessment: Database["public"]["Enums"]["batch_quality"]
          treat: Json
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          input_batch_id?: string | null
          notes?: string | null
          organisation_id: string
          output_batch_id: string
          quality_assessment: Database["public"]["Enums"]["batch_quality"]
          treat: Json
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          input_batch_id?: string | null
          notes?: string | null
          organisation_id?: string
          output_batch_id?: string
          quality_assessment?: Database["public"]["Enums"]["batch_quality"]
          treat?: Json
        }
        Relationships: [
          {
            foreignKeyName: "treatments_input_batch_id_fkey"
            columns: ["input_batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treatments_input_batch_id_fkey"
            columns: ["input_batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treatments_input_batch_id_fkey"
            columns: ["input_batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treatments_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treatments_output_batch_id_fkey"
            columns: ["output_batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treatments_output_batch_id_fkey"
            columns: ["output_batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treatments_output_batch_id_fkey"
            columns: ["output_batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      trip: {
        Row: {
          created_at: string
          created_by: string | null
          end_date: string | null
          id: string
          location_coordinate: unknown
          location_name: string | null
          metadata: Json | null
          name: string
          organisation_id: string
          start_date: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          id?: string
          location_coordinate?: unknown
          location_name?: string | null
          metadata?: Json | null
          name: string
          organisation_id: string
          start_date?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          id?: string
          location_coordinate?: unknown
          location_name?: string | null
          metadata?: Json | null
          name?: string
          organisation_id?: string
          start_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trip_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_member: {
        Row: {
          id: string
          joined_at: string | null
          role: string | null
          trip_id: string
          user_id: string
        }
        Insert: {
          id?: string
          joined_at?: string | null
          role?: string | null
          trip_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string | null
          role?: string | null
          trip_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_member_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trip"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_species: {
        Row: {
          id: string
          species_id: string
          trip_id: string
        }
        Insert: {
          id?: string
          species_id: string
          trip_id: string
        }
        Update: {
          id?: string
          species_id?: string
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_species_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "species"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_species_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trip"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      active_batches: {
        Row: {
          code: string | null
          collection_id: string | null
          created_at: string | null
          current_location_id: string | null
          current_weight: number | null
          id: string | null
          is_cleaned: boolean | null
          is_treated: boolean | null
          latest_quality_statistics: Json | null
          notes: string | null
          organisation_id: string | null
          original_weight: number | null
          species_id: string | null
          species_name: string | null
          weight_grams: number | null
        }
        Relationships: [
          {
            foreignKeyName: "batch_storage_location_id_fkey"
            columns: ["current_location_id"]
            isOneToOne: false
            referencedRelation: "storage_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batches_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collection"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batches_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "obfuscated_collection_data"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batches_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      active_sub_batches: {
        Row: {
          batch_id: string | null
          container_id: string | null
          created_at: string | null
          current_location_id: string | null
          current_weight: number | null
          held_by_org_id: string | null
          id: string | null
          notes: string | null
          original_weight: number | null
          weight_grams: number | null
        }
        Relationships: [
          {
            foreignKeyName: "batch_storage_location_id_fkey"
            columns: ["current_location_id"]
            isOneToOne: false
            referencedRelation: "storage_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batches_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batches_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batches_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batches_container_id_fkey"
            columns: ["container_id"]
            isOneToOne: false
            referencedRelation: "containers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batches_held_by_org_id_fkey"
            columns: ["held_by_org_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      batch_current_weight: {
        Row: {
          current_weight: number | null
          id: string | null
          original_weight: number | null
        }
        Insert: {
          current_weight?: never
          id?: string | null
          original_weight?: number | null
        }
        Update: {
          current_weight?: never
          id?: string | null
          original_weight?: number | null
        }
        Relationships: []
      }
      batch_lineage: {
        Row: {
          batch_id: string | null
          created_at: string | null
          creation_event: string | null
          event_details: Json | null
          parent_batch_id: string | null
        }
        Relationships: []
      }
      batch_lineage_to_collections: {
        Row: {
          batch_id: string | null
          collection_id: string | null
        }
        Relationships: []
      }
      current_batch_custody: {
        Row: {
          batch_id: string | null
          organisation_id: string | null
          received_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "batch_custody_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_custody_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_custody_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_custody_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      current_batch_storage: {
        Row: {
          batch_id: string | null
          id: string | null
          location_id: string | null
          notes: string | null
          stored_at: string | null
          sub_batch_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "batch_storage_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "storage_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_storage_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "active_sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_storage_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_storage_sub_batch_id_fkey"
            columns: ["sub_batch_id"]
            isOneToOne: false
            referencedRelation: "sub_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batches_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "active_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batches_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batch_current_weight"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sub_batches_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      geography_columns: {
        Row: {
          coord_dimension: number | null
          f_geography_column: unknown
          f_table_catalog: unknown
          f_table_name: unknown
          f_table_schema: unknown
          srid: number | null
          type: string | null
        }
        Relationships: []
      }
      geometry_columns: {
        Row: {
          coord_dimension: number | null
          f_geometry_column: unknown
          f_table_catalog: string | null
          f_table_name: unknown
          f_table_schema: unknown
          srid: number | null
          type: string | null
        }
        Insert: {
          coord_dimension?: number | null
          f_geometry_column?: unknown
          f_table_catalog?: string | null
          f_table_name?: unknown
          f_table_schema?: unknown
          srid?: number | null
          type?: string | null
        }
        Update: {
          coord_dimension?: number | null
          f_geometry_column?: unknown
          f_table_catalog?: string | null
          f_table_name?: unknown
          f_table_schema?: unknown
          srid?: number | null
          type?: string | null
        }
        Relationships: []
      }
      obfuscated_collection_data: {
        Row: {
          collected_month_year: string | null
          id: string | null
          organisation_id: string | null
        }
        Insert: {
          collected_month_year?: never
          id?: string | null
          organisation_id?: string | null
        }
        Update: {
          collected_month_year?: never
          id?: string | null
          organisation_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "collection_company_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisation"
            referencedColumns: ["id"]
          },
        ]
      }
      sub_batch_current_weight: {
        Row: {
          current_weight: number | null
          id: string | null
          original_weight: number | null
        }
        Insert: {
          current_weight?: never
          id?: string | null
          original_weight?: number | null
        }
        Update: {
          current_weight?: never
          id?: string | null
          original_weight?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      _postgis_deprecate: {
        Args: { newname: string; oldname: string; version: string }
        Returns: undefined
      }
      _postgis_index_extent: {
        Args: { col: string; tbl: unknown }
        Returns: unknown
      }
      _postgis_pgsql_version: { Args: never; Returns: string }
      _postgis_scripts_pgsql_version: { Args: never; Returns: string }
      _postgis_selectivity: {
        Args: { att_name: string; geom: unknown; mode?: string; tbl: unknown }
        Returns: number
      }
      _postgis_stats: {
        Args: { ""?: string; att_name: string; tbl: unknown }
        Returns: string
      }
      _st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_crosses: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      _st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_intersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      _st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      _st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      _st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_sortablehash: { Args: { geom: unknown }; Returns: number }
      _st_touches: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_voronoi: {
        Args: {
          clip?: unknown
          g1: unknown
          return_polygons?: boolean
          tolerance?: number
        }
        Returns: unknown
      }
      _st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      addauth: { Args: { "": string }; Returns: boolean }
      addgeometrycolumn:
        | {
            Args: {
              catalog_name: string
              column_name: string
              new_dim: number
              new_srid_in: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
      assert_bag_not_reserved: {
        Args: { p_sub_batch_id: string }
        Returns: undefined
      }
      assert_batch_bags_not_reserved: {
        Args: { p_batch_ids: string[] }
        Returns: undefined
      }
      assert_same_custodian: {
        Args: { p_batch_ids: string[] }
        Returns: string
      }
      auth_org_permissions: { Args: never; Returns: string[] }
      auth_org_role: { Args: never; Returns: string }
      batch_has_externally_held_bags: {
        Args: { p_batch_id: string }
        Returns: boolean
      }
      batch_weight_info: {
        Args: { batch_row: Database["public"]["Tables"]["batches"]["Row"] }
        Returns: Json
      }
      bytea_to_text: { Args: { data: string }; Returns: string }
      calculate_quality_test_statistics: {
        Args: { p_test_id: string }
        Returns: Json
      }
      calculate_standard_deviation: {
        Args: { input_values: number[] }
        Returns: number
      }
      can_read_batch: { Args: { p_batch_id: string }; Returns: boolean }
      can_read_sub_batch: { Args: { p_sub_batch_id: string }; Returns: boolean }
      current_custodian_org_id: {
        Args: { p_batch_id: string }
        Returns: string
      }
      current_org_id: { Args: never; Returns: string }
      current_user_role: { Args: never; Returns: string }
      custom_access_token_hook: { Args: { event: Json }; Returns: Json }
      disablelongtransactions: { Args: never; Returns: string }
      dropgeometrycolumn:
        | {
            Args: {
              catalog_name: string
              column_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | { Args: { column_name: string; table_name: string }; Returns: string }
      dropgeometrytable:
        | {
            Args: {
              catalog_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | { Args: { schema_name: string; table_name: string }; Returns: string }
        | { Args: { table_name: string }; Returns: string }
      enablelongtransactions: { Args: never; Returns: string }
      equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      fn_assign_bags_for_testing: {
        Args: { p_bags: Json; p_provider_org_id: string }
        Returns: {
          assigned_at: string
          assigned_by_org_id: string
          assigned_to_org_id: string
          batch_id: string
          closed_at: string | null
          completed_at: string | null
          id: string
          outbound_transfer_item_id: string
          outcome: string | null
          sub_batch_id: string
          work_closed_at: string | null
          work_closed_by: string | null
          work_status: string | null
          work_status_note: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "batch_testing_assignment"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      fn_bag_and_store_cleaning_outputs: {
        Args: { p_bags: Json; p_cleaning_id: string }
        Returns: string[]
      }
      fn_bag_cleaning_outputs_unclassified: {
        Args: { p_bags: Json; p_cleaning_id: string }
        Returns: string[]
      }
      fn_cancel_ownership_transfer: {
        Args: { p_transfer_id: string }
        Returns: Json
      }
      fn_clean_batch: {
        Args: {
          p_cleaning_notes?: string
          p_duration?: string
          p_input_batch_id: string
          p_is_cleaned?: boolean
          p_material_notes?: string
          p_material_subtype?: string
          p_material_type?: string[]
          p_outputs?: Json
          p_worker_ids?: string[]
        }
        Returns: string
      }
      fn_clean_sub_batch: {
        Args: {
          p_cleaning_notes?: string
          p_duration?: string
          p_is_cleaned?: boolean
          p_material_notes?: string
          p_material_subtype?: string
          p_material_type?: string[]
          p_outputs?: Json
          p_sub_batch_id: string
          p_worker_ids?: string[]
        }
        Returns: string
      }
      fn_clean_sub_batch_without_lineage: {
        Args: {
          p_cleaning_notes?: string
          p_duration?: string
          p_is_cleaned?: boolean
          p_material_notes?: string
          p_material_subtype?: string
          p_material_type?: string[]
          p_outputs?: Json
          p_sub_batch_id: string
          p_worker_ids?: string[]
        }
        Returns: string
      }
      fn_close_spent_testing_assignments: {
        Args: { p_assignment_ids: string[]; p_outcome: string }
        Returns: undefined
      }
      fn_close_storage_for_transfer: {
        Args: { p_at: string; p_note: string; p_sub_batch_id: string }
        Returns: undefined
      }
      fn_combine_batches: {
        Args: { p_notes?: string; p_source_batch_ids: string[] }
        Returns: string
      }
      fn_complete_ownership_transfer: {
        Args: { p_transfer_id: string }
        Returns: undefined
      }
      fn_create_quality_test: {
        Args: {
          p_batch_id: string
          p_performed_by_organisation_id: string
          p_result: Json
          p_sub_batch_id: string
        }
        Returns: string
      }
      fn_create_quality_test_without_adjustment_classification: {
        Args: {
          p_batch_id: string
          p_performed_by_organisation_id: string
          p_result: Json
          p_sub_batch_id: string
        }
        Returns: string
      }
      fn_create_quality_test_without_work_completion: {
        Args: {
          p_batch_id: string
          p_performed_by_organisation_id: string
          p_result: Json
          p_sub_batch_id: string
        }
        Returns: string
      }
      fn_delete_quality_test: {
        Args: { p_test_id: string }
        Returns: undefined
      }
      fn_get_container_usage: {
        Args: never
        Returns: {
          collection_count: number
          container_id: string
          storage_sub_batch_count: number
        }[]
      }
      fn_incoming_transfer_notes: {
        Args: never
        Returns: {
          notes: string
          transfer_id: string
        }[]
      }
      fn_list_transfer_link_requests: { Args: never; Returns: Json }
      fn_lock_batch_bags_for_consumption: {
        Args: { p_batch_ids: string[] }
        Returns: undefined
      }
      fn_merge_batches: {
        Args: { p_notes?: string; p_source_batch_ids: string[] }
        Returns: string
      }
      fn_merge_sub_batches: {
        Args: {
          p_container_id?: string
          p_location_id?: string
          p_notes?: string
          p_sub_batch_ids: string[]
        }
        Returns: string
      }
      fn_merge_sub_batches_without_adjustment_classification: {
        Args: {
          p_container_id?: string
          p_location_id?: string
          p_notes?: string
          p_sub_batch_ids: string[]
        }
        Returns: string
      }
      fn_mix_batches: {
        Args: { p_notes?: string; p_source_batch_ids: string[] }
        Returns: string
      }
      fn_quality_test_consumed_weight: {
        Args: { p_result: Json }
        Returns: number
      }
      fn_received_batch_note: { Args: { p_batch_id: string }; Returns: string }
      fn_received_batch_provenance: {
        Args: { p_batch_id: string }
        Returns: Json
      }
      fn_received_batch_sources: {
        Args: never
        Returns: {
          batch_id: string
          received_at: string
          sender_org_name: string
        }[]
      }
      fn_received_batch_storage_history: {
        Args: { p_batch_id: string }
        Returns: {
          duration: string
          ended_at: string
          hop: number
          started_at: string
        }[]
      }
      fn_remove_storage_location: {
        Args: { p_location_id: string }
        Returns: string
      }
      fn_resolve_testing_assignments_for_sub_batch: {
        Args: { p_sub_batch_id: string }
        Returns: {
          assignment_id: string
        }[]
      }
      fn_respond_transfer_link_request: {
        Args: { p_accept: boolean; p_request_id: string }
        Returns: Json
      }
      fn_return_bag_from_testing: {
        Args: { p_assignment_id: string }
        Returns: {
          assigned_at: string
          assigned_by_org_id: string
          assigned_to_org_id: string
          batch_id: string
          closed_at: string | null
          completed_at: string | null
          id: string
          outbound_transfer_item_id: string
          outcome: string | null
          sub_batch_id: string
          work_closed_at: string | null
          work_closed_by: string | null
          work_status: string | null
          work_status_note: string | null
        }
        SetofOptions: {
          from: "*"
          to: "batch_testing_assignment"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fn_return_bags_from_testing: {
        Args: {
          p_is_final?: boolean
          p_items: Json
          p_variance_reason?: string
          p_work_status?: string
          p_work_status_note?: string
        }
        Returns: {
          returned_sub_batch_id: string
          returned_weight_grams: number
          source_sub_batch_id: string
          transfer_event_id: string
          transfer_item_id: string
        }[]
      }
      fn_return_bags_from_testing_without_final_variance: {
        Args: {
          p_items: Json
          p_work_status?: string
          p_work_status_note?: string
        }
        Returns: {
          returned_sub_batch_id: string
          returned_weight_grams: number
          source_sub_batch_id: string
          transfer_event_id: string
          transfer_item_id: string
        }[]
      }
      fn_return_held_bag_from_testing: {
        Args: { p_sub_batch_id: string }
        Returns: {
          assigned_at: string
          assigned_by_org_id: string
          assigned_to_org_id: string
          batch_id: string
          closed_at: string | null
          completed_at: string | null
          id: string
          outbound_transfer_item_id: string
          outcome: string | null
          sub_batch_id: string
          work_closed_at: string | null
          work_closed_by: string | null
          work_status: string | null
          work_status_note: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "batch_testing_assignment"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      fn_send_bags_for_transfer: {
        Args: {
          p_bags: Json
          p_notes: string
          p_recipient_org_id: string
          p_request_id: string
        }
        Returns: Json
      }
      fn_set_accepts_transfers: { Args: { p_accepts: boolean }; Returns: Json }
      fn_set_sub_batch_storage: {
        Args: {
          p_effective_at?: string
          p_location_id?: string
          p_notes?: string
          p_sub_batch_id: string
        }
        Returns: {
          batch_id: string
          created_at: string
          id: string
          location_id: string
          moved_out_at: string | null
          notes: string | null
          stored_at: string | null
          sub_batch_id: string
        }
        SetofOptions: {
          from: "*"
          to: "batch_storage"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fn_set_testing_assignment_work_status: {
        Args: {
          p_assignment_id: string
          p_note?: string
          p_work_status: string
        }
        Returns: {
          assigned_at: string
          assigned_by_org_id: string
          assigned_to_org_id: string
          batch_id: string
          closed_at: string | null
          completed_at: string | null
          id: string
          outbound_transfer_item_id: string
          outcome: string | null
          sub_batch_id: string
          work_closed_at: string | null
          work_closed_by: string | null
          work_status: string | null
          work_status_note: string | null
        }
        SetofOptions: {
          from: "*"
          to: "batch_testing_assignment"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fn_split_batch: {
        Args: {
          p_notes?: string
          p_parent_batch_id: string
          p_weight_grams?: number
        }
        Returns: string
      }
      fn_split_sub_batch: {
        Args: { p_outputs: Json; p_sub_batch_id: string }
        Returns: string[]
      }
      fn_split_sub_batch_without_lineage: {
        Args: { p_outputs: Json; p_sub_batch_id: string }
        Returns: string[]
      }
      fn_sub_batch_reservations: {
        Args: never
        Returns: {
          recipient_org_name: string
          sub_batch_id: string
          transfer_id: string
        }[]
      }
      fn_testing_assignment_has_held_seed: {
        Args: { p_assignment_id: string }
        Returns: boolean
      }
      fn_testing_held_bag_tests: {
        Args: never
        Returns: {
          sub_batch_id: string
          test_id: string
        }[]
      }
      fn_testing_held_bags: {
        Args: never
        Returns: {
          assignment_id: string
          sub_batch_id: string
        }[]
      }
      fn_testing_test_history: {
        Args: never
        Returns: {
          batch_code: string
          batch_id: string
          collection_code: string
          owner_org_name: string
          performed_by_organisation_id: string
          result: Json
          species_name: string
          statistics: Json
          sub_batch_id: string
          test_id: string
          tested_at: string
          tested_by: string
        }[]
      }
      fn_transfer_authorise_received_batch: {
        Args: { p_batch_id: string }
        Returns: string[]
      }
      fn_transfer_bag_problem: {
        Args: {
          p_expected_weight?: number
          p_sender_org_id: string
          p_sub_batch_id: string
          p_transfer_id?: string
        }
        Returns: {
          code: string
          message: string
        }[]
      }
      fn_transfer_directory: {
        Args: never
        Returns: {
          has_pending_request: boolean
          id: string
          is_linked: boolean
          name: string
        }[]
      }
      fn_transfer_history: { Args: never; Returns: Json }
      fn_transfer_lock_pair: {
        Args: { p_recipient_org_id: string; p_sender_org_id: string }
        Returns: undefined
      }
      fn_transfer_numeric_or_null: { Args: { p_value: Json }; Returns: number }
      fn_transfer_project_result: {
        Args: { p_result: Json; p_type: string }
        Returns: Json
      }
      fn_transfer_project_statistics: {
        Args: { p_statistics: Json }
        Returns: Json
      }
      fn_transfer_quality_test_type: {
        Args: { p_result: Json; p_type: string }
        Returns: string
      }
      fn_transfer_resolve_caller: {
        Args: { p_level?: string }
        Returns: string
      }
      fn_transfer_send_result: {
        Args: {
          p_link_request_created: boolean
          p_replayed: boolean
          p_transfer_id: string
        }
        Returns: Json
      }
      fn_transfer_source_facts: {
        Args: { p_batch_id: string }
        Returns: {
          collection_code: string
          collection_year: number
          ibra_code: string
          species_ala_guid: string
          species_id: string
          species_indigenous_name: string
          species_name: string
        }[]
      }
      fn_update_batch_cleaning: {
        Args: {
          p_cleaning_id: string
          p_cleaning_notes?: string
          p_duration?: string
          p_material_notes?: string
          p_material_subtype?: string
          p_material_type?: string[]
          p_worker_ids?: string[]
        }
        Returns: string
      }
      fn_update_batch_storage_record: {
        Args: { p_location_id?: string; p_notes?: string; p_storage_id: string }
        Returns: {
          batch_id: string
          created_at: string
          id: string
          location_id: string
          moved_out_at: string | null
          notes: string | null
          stored_at: string | null
          sub_batch_id: string
        }
        SetofOptions: {
          from: "*"
          to: "batch_storage"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      generate_collection_code: {
        Args: {
          p_collection_id: string
          p_created_at: string
          p_field_name: string
          p_location: unknown
          p_organisation_id: string
          p_species_id: string
        }
        Returns: string
      }
      generate_org_abbreviation: { Args: { org_name: string }; Returns: string }
      generate_species_abbreviation: {
        Args: { species_name: string }
        Returns: string
      }
      geometry: { Args: { "": string }; Returns: unknown }
      geometry_above: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_below: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_cmp: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_contained_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_distance_box: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_distance_centroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_eq: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_ge: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_gt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_le: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_left: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_lt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overabove: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overbelow: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overleft: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overright: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_right: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_within: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geomfromewkt: { Args: { "": string }; Returns: unknown }
      get_ibra_code_from_location: {
        Args: { location_geom: unknown }
        Returns: string
      }
      get_ibra_regions: {
        Args: {
          detail_level?: string
          max_lat?: number
          max_lng?: number
          min_lat?: number
          min_lng?: number
        }
        Returns: {
          code: string
          geometry: unknown
          id: number
          name: string
          properties: Json
        }[]
      }
      get_invitation_by_token: {
        Args: { token_value: string }
        Returns: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string | null
          id: string
          invited_by: string
          name: string | null
          organisation_id: string
          organisation_name: string | null
          permissions: Database["public"]["Enums"]["org_permission"][]
          role: Database["public"]["Enums"]["org_user_types"]
          token: string
        }
        SetofOptions: {
          from: "*"
          to: "invitation"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_merged_batch_inherited_statistics: {
        Args: { p_merged_batch_id: string }
        Returns: Json
      }
      get_next_code_sequence: {
        Args: {
          base_code: string
          p_collection_id?: string
          p_organisation_id: string
        }
        Returns: number
      }
      get_organisation_users: {
        Args: never
        Returns: {
          email: string
          id: string
          is_active: boolean
          joined_at: string
          name: string
          organisation_id: string
          permissions: Database["public"]["Enums"]["org_permission"][]
          role: Database["public"]["Enums"]["org_user_types"]
        }[]
      }
      get_trip: {
        Args: { p_trip_id: string }
        Returns: {
          created_at: string
          created_by: string
          end_date: string
          id: string
          location_coordinate: string
          location_name: string
          members: string[]
          metadata: Json
          name: string
          organisation_id: string
          species: string[]
          start_date: string
        }[]
      }
      get_user_organisation_id: { Args: never; Returns: string }
      gettransactionid: { Args: never; Returns: unknown }
      has_org_permission: { Args: { p_permission: string }; Returns: boolean }
      holds_any_bag_of_batch: { Args: { p_batch_id: string }; Returns: boolean }
      http: {
        Args: { request: Database["public"]["CompositeTypes"]["http_request"] }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "http_request"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_delete:
        | {
            Args: { uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { content: string; content_type: string; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_get:
        | {
            Args: { uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { data: Json; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_head: {
        Args: { uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_header: {
        Args: { field: string; value: string }
        Returns: Database["public"]["CompositeTypes"]["http_header"]
        SetofOptions: {
          from: "*"
          to: "http_header"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_list_curlopt: {
        Args: never
        Returns: {
          curlopt: string
          value: string
        }[]
      }
      http_patch: {
        Args: { content: string; content_type: string; uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_post:
        | {
            Args: { content: string; content_type: string; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { data: Json; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_put: {
        Args: { content: string; content_type: string; uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_reset_curlopt: { Args: never; Returns: boolean }
      http_set_curlopt: {
        Args: { curlopt: string; value: string }
        Returns: boolean
      }
      is_bag_reserved: { Args: { p_sub_batch_id: string }; Returns: boolean }
      is_batch_custodian_or_past: {
        Args: { auth_uid: string; batch_id: string }
        Returns: boolean
      }
      is_batch_owner: { Args: { p_batch_id: string }; Returns: boolean }
      is_current_bag_custodian: {
        Args: { p_sub_batch_id: string; p_user_id: string }
        Returns: boolean
      }
      is_current_custodian: {
        Args: { p_batch_id: string; p_user_id: string }
        Returns: boolean
      }
      is_linked_testing_provider: {
        Args: { p_provider_org_id: string; p_requesting_org_id: string }
        Returns: boolean
      }
      is_org_admin: { Args: { org_id: string }; Returns: boolean }
      is_org_member: {
        Args: { org_id: string; user_id: string }
        Returns: boolean
      }
      load_ibra7_regions_paginated: { Args: never; Returns: undefined }
      longtransactionsenabled: { Args: never; Returns: boolean }
      populate_geometry_columns:
        | { Args: { tbl_oid: unknown; use_typmod?: boolean }; Returns: number }
        | { Args: { use_typmod?: boolean }; Returns: string }
      postgis_constraint_dims: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_srid: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_type: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: string
      }
      postgis_extensions_upgrade: { Args: never; Returns: string }
      postgis_full_version: { Args: never; Returns: string }
      postgis_geos_version: { Args: never; Returns: string }
      postgis_lib_build_date: { Args: never; Returns: string }
      postgis_lib_revision: { Args: never; Returns: string }
      postgis_lib_version: { Args: never; Returns: string }
      postgis_libjson_version: { Args: never; Returns: string }
      postgis_liblwgeom_version: { Args: never; Returns: string }
      postgis_libprotobuf_version: { Args: never; Returns: string }
      postgis_libxml_version: { Args: never; Returns: string }
      postgis_proj_version: { Args: never; Returns: string }
      postgis_scripts_build_date: { Args: never; Returns: string }
      postgis_scripts_installed: { Args: never; Returns: string }
      postgis_scripts_released: { Args: never; Returns: string }
      postgis_svn_version: { Args: never; Returns: string }
      postgis_type_name: {
        Args: {
          coord_dimension: number
          geomname: string
          use_new_name?: boolean
        }
        Returns: string
      }
      postgis_version: { Args: never; Returns: string }
      postgis_wagyu_version: { Args: never; Returns: string }
      set_org_user_permissions: {
        Args: {
          p_permissions: Database["public"]["Enums"]["org_permission"][]
          p_user_id: string
        }
        Returns: Database["public"]["Enums"]["org_permission"][]
      }
      st_3dclosestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3ddistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_3dlongestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmakebox: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmaxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dshortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_addpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_angle:
        | { Args: { line1: unknown; line2: unknown }; Returns: number }
        | {
            Args: { pt1: unknown; pt2: unknown; pt3: unknown; pt4?: unknown }
            Returns: number
          }
      st_area:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number }
      st_asencodedpolyline: {
        Args: { geom: unknown; nprecision?: number }
        Returns: string
      }
      st_asewkt: { Args: { "": string }; Returns: string }
      st_asgeojson:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | {
            Args: {
              geom_column?: string
              maxdecimaldigits?: number
              pretty_bool?: boolean
              r: Record<string, unknown>
            }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_asgml:
        | {
            Args: {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
            }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
        | {
            Args: {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
            Returns: string
          }
        | {
            Args: {
              geom: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
            Returns: string
          }
      st_askml:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; nprefix?: string }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; nprefix?: string }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_aslatlontext: {
        Args: { geom: unknown; tmpl?: string }
        Returns: string
      }
      st_asmarc21: { Args: { format?: string; geom: unknown }; Returns: string }
      st_asmvtgeom: {
        Args: {
          bounds: unknown
          buffer?: number
          clip_geom?: boolean
          extent?: number
          geom: unknown
        }
        Returns: unknown
      }
      st_assvg:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; rel?: number }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; rel?: number }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_astext: { Args: { "": string }; Returns: string }
      st_astwkb:
        | {
            Args: {
              geom: unknown
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              geom: unknown[]
              ids: number[]
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
            Returns: string
          }
      st_asx3d: {
        Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
        Returns: string
      }
      st_azimuth:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: number }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
      st_boundingdiagonal: {
        Args: { fits?: boolean; geom: unknown }
        Returns: unknown
      }
      st_buffer:
        | {
            Args: { geom: unknown; options?: string; radius: number }
            Returns: unknown
          }
        | {
            Args: { geom: unknown; quadsegs: number; radius: number }
            Returns: unknown
          }
      st_centroid: { Args: { "": string }; Returns: unknown }
      st_clipbybox2d: {
        Args: { box: unknown; geom: unknown }
        Returns: unknown
      }
      st_closestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_collect: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
      st_concavehull: {
        Args: {
          param_allow_holes?: boolean
          param_geom: unknown
          param_pctconvex: number
        }
        Returns: unknown
      }
      st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_coorddim: { Args: { geometry: unknown }; Returns: number }
      st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_crosses: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_curvetoline: {
        Args: { flags?: number; geom: unknown; tol?: number; toltype?: number }
        Returns: unknown
      }
      st_delaunaytriangles: {
        Args: { flags?: number; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_difference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_disjoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_distance:
        | {
            Args: { geog1: unknown; geog2: unknown; use_spheroid?: boolean }
            Returns: number
          }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
      st_distancesphere:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
        | {
            Args: { geom1: unknown; geom2: unknown; radius: number }
            Returns: number
          }
      st_distancespheroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_expand:
        | { Args: { box: unknown; dx: number; dy: number }; Returns: unknown }
        | {
            Args: { box: unknown; dx: number; dy: number; dz?: number }
            Returns: unknown
          }
        | {
            Args: {
              dm?: number
              dx: number
              dy: number
              dz?: number
              geom: unknown
            }
            Returns: unknown
          }
      st_force3d: { Args: { geom: unknown; zvalue?: number }; Returns: unknown }
      st_force3dm: {
        Args: { geom: unknown; mvalue?: number }
        Returns: unknown
      }
      st_force3dz: {
        Args: { geom: unknown; zvalue?: number }
        Returns: unknown
      }
      st_force4d: {
        Args: { geom: unknown; mvalue?: number; zvalue?: number }
        Returns: unknown
      }
      st_generatepoints:
        | { Args: { area: unknown; npoints: number }; Returns: unknown }
        | {
            Args: { area: unknown; npoints: number; seed: number }
            Returns: unknown
          }
      st_geogfromtext: { Args: { "": string }; Returns: unknown }
      st_geographyfromtext: { Args: { "": string }; Returns: unknown }
      st_geohash:
        | { Args: { geog: unknown; maxchars?: number }; Returns: string }
        | { Args: { geom: unknown; maxchars?: number }; Returns: string }
      st_geomcollfromtext: { Args: { "": string }; Returns: unknown }
      st_geometricmedian: {
        Args: {
          fail_if_not_converged?: boolean
          g: unknown
          max_iter?: number
          tolerance?: number
        }
        Returns: unknown
      }
      st_geometryfromtext: { Args: { "": string }; Returns: unknown }
      st_geomfromewkt: { Args: { "": string }; Returns: unknown }
      st_geomfromgeojson:
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": string }; Returns: unknown }
      st_geomfromgml: { Args: { "": string }; Returns: unknown }
      st_geomfromkml: { Args: { "": string }; Returns: unknown }
      st_geomfrommarc21: { Args: { marc21xml: string }; Returns: unknown }
      st_geomfromtext: { Args: { "": string }; Returns: unknown }
      st_gmltosql: { Args: { "": string }; Returns: unknown }
      st_hasarc: { Args: { geometry: unknown }; Returns: boolean }
      st_hausdorffdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_hexagon: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_hexagongrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_interpolatepoint: {
        Args: { line: unknown; point: unknown }
        Returns: number
      }
      st_intersection: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_intersects:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_isvaliddetail: {
        Args: { flags?: number; geom: unknown }
        Returns: Database["public"]["CompositeTypes"]["valid_detail"]
        SetofOptions: {
          from: "*"
          to: "valid_detail"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      st_length:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number }
      st_letters: { Args: { font?: Json; letters: string }; Returns: unknown }
      st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      st_linefromencodedpolyline: {
        Args: { nprecision?: number; txtin: string }
        Returns: unknown
      }
      st_linefromtext: { Args: { "": string }; Returns: unknown }
      st_linelocatepoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_linetocurve: { Args: { geometry: unknown }; Returns: unknown }
      st_locatealong: {
        Args: { geometry: unknown; leftrightoffset?: number; measure: number }
        Returns: unknown
      }
      st_locatebetween: {
        Args: {
          frommeasure: number
          geometry: unknown
          leftrightoffset?: number
          tomeasure: number
        }
        Returns: unknown
      }
      st_locatebetweenelevations: {
        Args: { fromelevation: number; geometry: unknown; toelevation: number }
        Returns: unknown
      }
      st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makebox2d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makeline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makevalid: {
        Args: { geom: unknown; params: string }
        Returns: unknown
      }
      st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_minimumboundingcircle: {
        Args: { inputgeom: unknown; segs_per_quarter?: number }
        Returns: unknown
      }
      st_mlinefromtext: { Args: { "": string }; Returns: unknown }
      st_mpointfromtext: { Args: { "": string }; Returns: unknown }
      st_mpolyfromtext: { Args: { "": string }; Returns: unknown }
      st_multilinestringfromtext: { Args: { "": string }; Returns: unknown }
      st_multipointfromtext: { Args: { "": string }; Returns: unknown }
      st_multipolygonfromtext: { Args: { "": string }; Returns: unknown }
      st_node: { Args: { g: unknown }; Returns: unknown }
      st_normalize: { Args: { geom: unknown }; Returns: unknown }
      st_offsetcurve: {
        Args: { distance: number; line: unknown; params?: string }
        Returns: unknown
      }
      st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_perimeter: {
        Args: { geog: unknown; use_spheroid?: boolean }
        Returns: number
      }
      st_pointfromtext: { Args: { "": string }; Returns: unknown }
      st_pointm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
        }
        Returns: unknown
      }
      st_pointz: {
        Args: {
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_pointzm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_polyfromtext: { Args: { "": string }; Returns: unknown }
      st_polygonfromtext: { Args: { "": string }; Returns: unknown }
      st_project: {
        Args: { azimuth: number; distance: number; geog: unknown }
        Returns: unknown
      }
      st_quantizecoordinates: {
        Args: {
          g: unknown
          prec_m?: number
          prec_x: number
          prec_y?: number
          prec_z?: number
        }
        Returns: unknown
      }
      st_reduceprecision: {
        Args: { geom: unknown; gridsize: number }
        Returns: unknown
      }
      st_relate: { Args: { geom1: unknown; geom2: unknown }; Returns: string }
      st_removerepeatedpoints: {
        Args: { geom: unknown; tolerance?: number }
        Returns: unknown
      }
      st_segmentize: {
        Args: { geog: unknown; max_segment_length: number }
        Returns: unknown
      }
      st_setsrid:
        | { Args: { geog: unknown; srid: number }; Returns: unknown }
        | { Args: { geom: unknown; srid: number }; Returns: unknown }
      st_sharedpaths: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_shortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_simplifypolygonhull: {
        Args: { geom: unknown; is_outer?: boolean; vertex_fraction: number }
        Returns: unknown
      }
      st_split: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
      st_square: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_squaregrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_srid:
        | { Args: { geog: unknown }; Returns: number }
        | { Args: { geom: unknown }; Returns: number }
      st_subdivide: {
        Args: { geom: unknown; gridsize?: number; maxvertices?: number }
        Returns: unknown[]
      }
      st_swapordinates: {
        Args: { geom: unknown; ords: unknown }
        Returns: unknown
      }
      st_symdifference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_symmetricdifference: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_tileenvelope: {
        Args: {
          bounds?: unknown
          margin?: number
          x: number
          y: number
          zoom: number
        }
        Returns: unknown
      }
      st_touches: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_transform:
        | {
            Args: { from_proj: string; geom: unknown; to_proj: string }
            Returns: unknown
          }
        | {
            Args: { from_proj: string; geom: unknown; to_srid: number }
            Returns: unknown
          }
        | { Args: { geom: unknown; to_proj: string }; Returns: unknown }
      st_triangulatepolygon: { Args: { g1: unknown }; Returns: unknown }
      st_union:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
        | {
            Args: { geom1: unknown; geom2: unknown; gridsize: number }
            Returns: unknown
          }
      st_voronoilines: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_voronoipolygons: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_wkbtosql: { Args: { wkb: string }; Returns: unknown }
      st_wkttosql: { Args: { "": string }; Returns: unknown }
      st_wrapx: {
        Args: { geom: unknown; move: number; wrap: number }
        Returns: unknown
      }
      sub_batch_weight_info: {
        Args: {
          sub_batch_row: Database["public"]["Tables"]["sub_batches"]["Row"]
        }
        Returns: Json
      }
      text_to_bytea: { Args: { data: string }; Returns: string }
      unlockrows: { Args: { "": string }; Returns: number }
      updategeometrysrid: {
        Args: {
          catalogn_name: string
          column_name: string
          new_srid_in: number
          schema_name: string
          table_name: string
        }
        Returns: string
      }
      urlencode:
        | { Args: { data: Json }; Returns: string }
        | {
            Args: { string: string }
            Returns: {
              error: true
            } & "Could not choose the best candidate function between: public.urlencode(string => bytea), public.urlencode(string => varchar). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
          }
        | {
            Args: { string: string }
            Returns: {
              error: true
            } & "Could not choose the best candidate function between: public.urlencode(string => bytea), public.urlencode(string => varchar). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
          }
      validate_treatment_array: { Args: { treats: Json }; Returns: boolean }
    }
    Enums: {
      batch_quality: "ORG" | "HQ" | "LQ"
      batch_treatment_type: "sort" | "coat" | "treat" | "other"
      batch_weight_adjustment_kind:
        | "test_consumption"
        | "variance"
        | "split"
        | "merge"
        | "cleaning"
        | "correction"
        | "transfer_out"
      container_purpose: "collection" | "storage"
      org_permission: "collections" | "inventory"
      org_user_types: "Member" | "Admin"
      organisation_link_kind: "testing" | "transfer"
      person_source_type: "user" | "personnel"
      seed_transfer_event_kind:
        | "testing_dispatch"
        | "return"
        | "reversal"
        | "correction"
        | "ownership_transfer"
      sub_batch_lineage_operation_kind:
        | "split"
        | "merge"
        | "cleaning"
        | "transfer"
    }
    CompositeTypes: {
      geometry_dump: {
        path: number[] | null
        geom: unknown
      }
      http_header: {
        field: string | null
        value: string | null
      }
      http_request: {
        method: unknown
        uri: string | null
        headers: Database["public"]["CompositeTypes"]["http_header"][] | null
        content_type: string | null
        content: string | null
      }
      http_response: {
        status: number | null
        content_type: string | null
        headers: Database["public"]["CompositeTypes"]["http_header"][] | null
        content: string | null
      }
      valid_detail: {
        valid: boolean | null
        reason: string | null
        location: unknown
      }
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      batch_quality: ["ORG", "HQ", "LQ"],
      batch_treatment_type: ["sort", "coat", "treat", "other"],
      batch_weight_adjustment_kind: [
        "test_consumption",
        "variance",
        "split",
        "merge",
        "cleaning",
        "correction",
        "transfer_out",
      ],
      container_purpose: ["collection", "storage"],
      org_permission: ["collections", "inventory"],
      org_user_types: ["Member", "Admin"],
      organisation_link_kind: ["testing", "transfer"],
      person_source_type: ["user", "personnel"],
      seed_transfer_event_kind: [
        "testing_dispatch",
        "return",
        "reversal",
        "correction",
        "ownership_transfer",
      ],
      sub_batch_lineage_operation_kind: [
        "split",
        "merge",
        "cleaning",
        "transfer",
      ],
    },
  },
} as const

