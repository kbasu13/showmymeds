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
      ask_usage: {
        Row: {
          created_at: string
          credits: number
          id: string
          input_tokens: number
          output_tokens: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credits?: number
          id?: string
          input_tokens?: number
          output_tokens?: number
          user_id: string
        }
        Update: {
          created_at?: string
          credits?: number
          id?: string
          input_tokens?: number
          output_tokens?: number
          user_id?: string
        }
        Relationships: []
      }
      caregiver_links: {
        Row: {
          accepted_at: string | null
          caregiver_id: string | null
          created_at: string
          expires_at: string
          id: string
          invite_message: string | null
          invite_token: string
          patient_id: string
          recipient_name: string
          share_method: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          caregiver_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          invite_message?: string | null
          invite_token?: string
          patient_id: string
          recipient_name?: string
          share_method?: string | null
          status?: string
        }
        Update: {
          accepted_at?: string | null
          caregiver_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          invite_message?: string | null
          invite_token?: string
          patient_id?: string
          recipient_name?: string
          share_method?: string | null
          status?: string
        }
        Relationships: []
      }
      discount_codes: {
        Row: {
          active: boolean
          code: string
          created_at: string
          expires_at: string | null
          id: string
          max_uses: number | null
          percent: number
          used_count: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          percent: number
          used_count?: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          percent?: number
          used_count?: number
        }
        Relationships: []
      }
      discount_redemptions: {
        Row: {
          code_id: string
          id: string
          plan: string | null
          redeemed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_id: string
          id?: string
          plan?: string | null
          redeemed_at?: string
          user_id: string
        }
        Update: {
          code_id?: string
          id?: string
          plan?: string | null
          redeemed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "discount_redemptions_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "discount_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      dose_logs: {
        Row: {
          id: string
          medicine_id: string
          scheduled_date: string
          scheduled_time: string
          taken_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          medicine_id: string
          scheduled_date: string
          scheduled_time: string
          taken_at?: string
          user_id?: string
        }
        Update: {
          id?: string
          medicine_id?: string
          scheduled_date?: string
          scheduled_time?: string
          taken_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dose_logs_medicine_id_fkey"
            columns: ["medicine_id"]
            isOneToOne: false
            referencedRelation: "medicines"
            referencedColumns: ["id"]
          },
        ]
      }
      dose_push_schedule: {
        Row: {
          gate_expr: string | null
          hold_until: string | null
          id: boolean
          job_id: number
        }
        ComputedFields: never
        Insert: {
          gate_expr?: string | null
          hold_until?: string | null
          id?: boolean
          job_id: number
        }
        Update: {
          gate_expr?: string | null
          hold_until?: string | null
          id?: boolean
          job_id?: number
        }
        Relationships: []
      }
      medicines: {
        Row: {
          breaks: NonNullable<Json>
          composition: string | null
          created_at: string
          dosage: string | null
          dose_qty: number
          end_date: string | null
          form: string
          id: string
          image_url: string | null
          manufacturer: string | null
          name: string
          notes: string | null
          paused_from: string | null
          prescription_path: string | null
          repeat_every: number
          start_date: string
          status: string
          stock: number
          times: string[]
          user_id: string
          warn_days: number
          week_days: number[] | null
        }
        ComputedFields: never
        Insert: {
          breaks?: NonNullable<Json>
          composition?: string | null
          created_at?: string
          dosage?: string | null
          dose_qty?: number
          end_date?: string | null
          form?: string
          id?: string
          image_url?: string | null
          manufacturer?: string | null
          name: string
          notes?: string | null
          paused_from?: string | null
          prescription_path?: string | null
          repeat_every?: number
          start_date?: string
          status?: string
          stock?: number
          times?: string[]
          user_id?: string
          warn_days?: number
          week_days?: number[] | null
        }
        Update: {
          breaks?: NonNullable<Json>
          composition?: string | null
          created_at?: string
          dosage?: string | null
          dose_qty?: number
          end_date?: string | null
          form?: string
          id?: string
          image_url?: string | null
          manufacturer?: string | null
          name?: string
          notes?: string | null
          paused_from?: string | null
          prescription_path?: string | null
          repeat_every?: number
          start_date?: string
          status?: string
          stock?: number
          times?: string[]
          user_id?: string
          warn_days?: number
          week_days?: number[] | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          admin_note: string | null
          base_amount: number
          bill_name: string | null
          created_at: string
          discount_code: string | null
          discount_percent: number
          gst_amount: number
          gst_percent: number
          id: string
          invoice_no: string | null
          plan: string
          premium_until: string | null
          recorded_by_admin: boolean
          reviewed_at: string | null
          status: string
          support_note: string | null
          support_shared_at: string | null
          terms_accepted_at: string
          total: number
          txn_no: string
          user_gstin: string | null
          user_id: string
          utr: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          base_amount: number
          bill_name?: string | null
          created_at?: string
          discount_code?: string | null
          discount_percent?: number
          gst_amount: number
          gst_percent?: number
          id?: string
          invoice_no?: string | null
          plan: string
          premium_until?: string | null
          recorded_by_admin?: boolean
          reviewed_at?: string | null
          status?: string
          support_note?: string | null
          support_shared_at?: string | null
          terms_accepted_at?: string
          total: number
          txn_no?: string
          user_gstin?: string | null
          user_id: string
          utr: string
        }
        Update: {
          admin_note?: string | null
          base_amount?: number
          bill_name?: string | null
          created_at?: string
          discount_code?: string | null
          discount_percent?: number
          gst_amount?: number
          gst_percent?: number
          id?: string
          invoice_no?: string | null
          plan?: string
          premium_until?: string | null
          recorded_by_admin?: boolean
          reviewed_at?: string | null
          status?: string
          support_note?: string | null
          support_shared_at?: string | null
          terms_accepted_at?: string
          total?: number
          txn_no?: string
          user_gstin?: string | null
          user_id?: string
          utr?: string
        }
        Relationships: []
      }
      premium_users: {
        Row: {
          expires_at: string | null
          granted_at: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          expires_at?: string | null
          granted_at?: string
          source?: string
          user_id: string
        }
        Update: {
          expires_at?: string | null
          granted_at?: string
          source?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          referral_code: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
          referral_code?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          referral_code?: string | null
        }
        Relationships: []
      }
      push_sent: {
        Row: {
          medicine_id: string
          scheduled_date: string
          scheduled_time: string
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          medicine_id: string
          scheduled_date: string
          scheduled_time: string
          sent_at?: string
        }
        Update: {
          medicine_id?: string
          scheduled_date?: string
          scheduled_time?: string
          sent_at?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          tz: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          tz?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          tz?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      referral_acceptances: {
        Row: {
          accepted_at: string
          share_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          share_id: string
          user_id: string
        }
        Update: {
          accepted_at?: string
          share_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_acceptances_share_id_fkey"
            columns: ["share_id"]
            isOneToOne: false
            referencedRelation: "referral_shares"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_senders: {
        Row: {
          code: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_shares: {
        Row: {
          code: string
          created_at: string
          id: string
          message: string
          method: string
          recipient_name: string
          sender_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          message: string
          method: string
          recipient_name?: string
          sender_id: string
          token?: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          message?: string
          method?: string
          recipient_name?: string
          sender_id?: string
          token?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_invite: { Args: { _token: string }; Returns: string }
      activate_premium_paid: {
        Args: { _code: string; _plan: string }
        Returns: string
      }
      admin_grant_premium: {
        Args: { _email: string; _expires: string }
        Returns: undefined
      }
      admin_list_payments: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          email: string
          id: string
          invoice_no: string
          plan: string
          status: string
          support_note: string
          support_shared_at: string
          total: number
          txn_no: string
          user_id: string
          utr: string
        }[]
      }
      admin_list_premium: {
        Args: Record<PropertyKey, never>
        Returns: {
          display_name: string
          email: string
          expires_at: string
          granted_at: string
          source: string
          user_id: string
        }[]
      }
      admin_record_past_payment: {
        Args: {
          _bill_name: string
          _discount: number
          _email: string
          _gstin: string
          _paid_on: string
          _plan: string
          _utr: string
        }
        Returns: {
          admin_note: string | null
          base_amount: number
          bill_name: string | null
          created_at: string
          discount_code: string | null
          discount_percent: number
          gst_amount: number
          gst_percent: number
          id: string
          invoice_no: string | null
          plan: string
          premium_until: string | null
          recorded_by_admin: boolean
          reviewed_at: string | null
          status: string
          support_note: string | null
          support_shared_at: string | null
          terms_accepted_at: string
          total: number
          txn_no: string
          user_gstin: string | null
          user_id: string
          utr: string
        }
        SetofOptions: {
          from: "*"
          to: "payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_review_payment: {
        Args: { _approve: boolean; _id: string; _note: string }
        Returns: undefined
      }
      admin_revoke_premium: { Args: { _user: string }; Returns: undefined }
      check_discount: { Args: { _code: string }; Returns: number }
      claim_referral: { Args: { _token: string }; Returns: boolean }
      create_referral_share: {
        Args: {
          _message: string
          _method: string
          _phone: string
          _recipient: string
        }
        Returns: {
          code: string
          created_at: string
          id: string
          message: string
          method: string
          recipient_name: string
          sender_id: string
          token: string
        }
        SetofOptions: {
          from: "*"
          to: "referral_shares"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      dose_push_sync: { Args: { p_catch_up?: boolean }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_account_active: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_caregiver_of: { Args: { _patient: string }; Returns: boolean }
      list_named_caregiver_links: {
        Args: Record<PropertyKey, never>
        Returns: {
          caregiver_id: string
          caregiver_name: string
          created_at: string
          expires_at: string
          id: string
          patient_id: string
          patient_name: string
          recipient_name: string
          share_method: string
          status: string
        }[]
      }
      redeem_discount: {
        Args: { _code: string; _plan: string }
        Returns: number
      }
      share_payment_with_admin: {
        Args: { _id: string; _note: string }
        Returns: undefined
      }
      submit_payment: {
        Args: {
          _bill_name: string
          _code: string
          _gstin: string
          _plan: string
          _utr: string
        }
        Returns: {
          admin_note: string | null
          base_amount: number
          bill_name: string | null
          created_at: string
          discount_code: string | null
          discount_percent: number
          gst_amount: number
          gst_percent: number
          id: string
          invoice_no: string | null
          plan: string
          premium_until: string | null
          recorded_by_admin: boolean
          reviewed_at: string | null
          status: string
          support_note: string | null
          support_shared_at: string | null
          terms_accepted_at: string
          total: number
          txn_no: string
          user_gstin: string | null
          user_id: string
          utr: string
        }
        SetofOptions: {
          from: "*"
          to: "payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      take_dose: {
        Args: { _date: string; _medicine: string; _time: string }
        Returns: undefined
      }
      untake_dose: {
        Args: { _date: string; _medicine: string; _time: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
