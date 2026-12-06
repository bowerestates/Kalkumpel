export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      entries: {
        Row: {
          barcode: string | null
          carbs: number
          created_at: string
          date: string
          fat: number
          id: string
          is_correction: boolean
          kcal: number
          meal: string
          meal_evidence: Json | null
          meal_score: Json | null
          name: string
          photo_path: string | null
          protein: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          barcode?: string | null
          carbs?: number
          created_at?: string
          date: string
          fat?: number
          id?: string
          is_correction?: boolean
          kcal?: number
          meal: string
          meal_evidence?: Json | null
          meal_score?: Json | null
          name: string
          photo_path?: string | null
          protein?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          barcode?: string | null
          carbs?: number
          created_at?: string
          date?: string
          fat?: number
          id?: string
          is_correction?: boolean
          kcal?: number
          meal?: string
          meal_evidence?: Json | null
          meal_score?: Json | null
          name?: string
          photo_path?: string | null
          protein?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      meal_ai_access_state: {
        Row: {
          created_at: string
          message: string
          model: string
          status: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          message: string
          model: string
          status: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          message?: string
          model?: string
          status?: number
          updated_at?: string
        }
        Relationships: []
      }
      meal_analysis_usage: {
        Row: {
          count: number
          created_at: string
          date: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          created_at?: string
          date: string
          updated_at?: string
          user_id: string
        }
        Update: {
          count?: number
          created_at?: string
          date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          activity: string
          age: number
          carbs_target: number
          created_at: string
          data_consent: NonNullable<Json>
          diet: string
          fat_target: number
          gender: string
          goal: string
          height: number
          id: string
          invite_code: string | null
          kcal_target: number
          name: string
          onboarded: boolean
          onboarding_details: NonNullable<Json>
          pace: string
          preferred_language: string
          protein_target: number
          target_weight: number
          updated_at: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          activity?: string
          age?: number
          carbs_target?: number
          created_at?: string
          data_consent?: NonNullable<Json>
          diet?: string
          fat_target?: number
          gender?: string
          goal?: string
          height?: number
          id: string
          invite_code?: string | null
          kcal_target?: number
          name?: string
          onboarded?: boolean
          onboarding_details?: NonNullable<Json>
          pace?: string
          preferred_language?: string
          protein_target?: number
          target_weight?: number
          updated_at?: string
          weight?: number
        }
        Update: {
          activity?: string
          age?: number
          carbs_target?: number
          created_at?: string
          data_consent?: NonNullable<Json>
          diet?: string
          fat_target?: number
          gender?: string
          goal?: string
          height?: number
          id?: string
          invite_code?: string | null
          kcal_target?: number
          name?: string
          onboarded?: boolean
          onboarding_details?: NonNullable<Json>
          pace?: string
          preferred_language?: string
          protein_target?: number
          target_weight?: number
          updated_at?: string
          weight?: number
        }
        Relationships: []
      }
      progress_photos: {
        Row: {
          created_at: string
          id: string
          path: string
          photo_date: string
          updated_at: string
          user_id: string
          weight_date: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          path: string
          photo_date: string
          updated_at?: string
          user_id: string
          weight_date?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          path?: string
          photo_date?: string
          updated_at?: string
          user_id?: string
          weight_date?: string | null
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string
          invitee_id: string
          inviter_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          invitee_id: string
          inviter_id: string
        }
        Update: {
          created_at?: string
          invitee_id?: string
          inviter_id?: string
        }
        Relationships: []
      }
      user_badges: {
        Row: {
          badge_id: string
          created_at: string
          earned_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badge_id: string
          created_at?: string
          earned_at?: string
          user_id: string
        }
        Update: {
          badge_id?: string
          created_at?: string
          earned_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_entitlements: {
        Row: {
          created_at: string
          pro_until: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          pro_until?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          pro_until?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      water_logs: {
        Row: {
          created_at: string
          date: string
          ml: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          ml?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string
          ml?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      weights: {
        Row: {
          created_at: string
          date: string
          id: string
          kg: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          id?: string
          kg: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          kg?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_pro: { Args: { _user_id: string }; Returns: boolean }
      redeem_invite: {
        Args: { _code: string; _invitee: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
