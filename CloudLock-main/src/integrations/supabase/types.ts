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
      password_categories: {
        Row: {
          color: string | null
          created_at: string | null
          icon: string | null
          id: string
          name: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          icon?: string | null
          id?: string
          name: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string | null
          icon?: string | null
          id?: string
          name?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      password_duplicates: {
        Row: {
          created_at: string | null
          duplicate_id: string | null
          id: string
          original_id: string | null
          similarity_score: number
          user_id: string
        }
        Insert: {
          created_at?: string | null
          duplicate_id?: string | null
          id?: string
          original_id?: string | null
          similarity_score: number
          user_id: string
        }
        Update: {
          created_at?: string | null
          duplicate_id?: string | null
          id?: string
          original_id?: string | null
          similarity_score?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "password_duplicates_duplicate_id_fkey"
            columns: ["duplicate_id"]
            isOneToOne: false
            referencedRelation: "passwords"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_duplicates_original_id_fkey"
            columns: ["original_id"]
            isOneToOne: false
            referencedRelation: "passwords"
            referencedColumns: ["id"]
          },
        ]
      }
      password_shares: {
        Row: {
          created_at: string | null
          expires_at: string | null
          id: string
          password_id: string
          permissions: Json
          shared_by: string
          shared_with: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          password_id: string
          permissions?: Json
          shared_by: string
          shared_with: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          password_id?: string
          permissions?: Json
          shared_by?: string
          shared_with?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "password_shares_password_id_fkey"
            columns: ["password_id"]
            isOneToOne: false
            referencedRelation: "passwords"
            referencedColumns: ["id"]
          },
        ]
      }
      password_versions: {
        Row: {
          created_at: string | null
          id: string
          notes: string | null
          password: string
          password_id: string
          title: string
          url: string | null
          user_id: string
          username: string
          version_number: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          notes?: string | null
          password: string
          password_id: string
          title: string
          url?: string | null
          user_id: string
          username: string
          version_number: number
        }
        Update: {
          created_at?: string | null
          id?: string
          notes?: string | null
          password?: string
          password_id?: string
          title?: string
          url?: string | null
          user_id?: string
          username?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "password_versions_password_id_fkey"
            columns: ["password_id"]
            isOneToOne: false
            referencedRelation: "passwords"
            referencedColumns: ["id"]
          },
        ]
      }
      passwords: {
        Row: {
          category_id: string | null
          color: string | null
          created_at: string | null
          id: string
          notes: string | null
          password: string
          title: string
          updated_at: string | null
          url: string | null
          user_id: string
          username: string
        }
        Insert: {
          category_id?: string | null
          color?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          password: string
          title: string
          updated_at?: string | null
          url?: string | null
          user_id: string
          username: string
        }
        Update: {
          category_id?: string | null
          color?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          password?: string
          title?: string
          updated_at?: string | null
          url?: string | null
          user_id?: string
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "passwords_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "password_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      secrets: {
        Row: {
          created_at: string | null
          id: string
          key: string
          updated_at: string | null
          value: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          key: string
          updated_at?: string | null
          value: string
        }
        Update: {
          created_at?: string | null
          id?: string
          key?: string
          updated_at?: string | null
          value?: string
        }
        Relationships: []
      }
      self_destruct_logs: {
        Row: {
          completed_at: string | null
          created_at: string | null
          error_message: string | null
          id: string
          initiated_at: string
          ip_address: string | null
          status: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          error_message?: string | null
          id?: string
          initiated_at?: string
          ip_address?: string | null
          status: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          error_message?: string | null
          id?: string
          initiated_at?: string
          ip_address?: string | null
          status?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      self_destruct_settings: {
        Row: {
          cooldown_period: unknown
          created_at: string | null
          notify_email: boolean
          require_2fa: boolean
          updated_at: string | null
          user_id: string
        }
        Insert: {
          cooldown_period?: unknown
          created_at?: string | null
          notify_email?: boolean
          require_2fa?: boolean
          updated_at?: string | null
          user_id: string
        }
        Update: {
          cooldown_period?: unknown
          created_at?: string | null
          notify_email?: boolean
          require_2fa?: boolean
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          created_at: string | null
          email: string
          id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      users: {
        Row: {
          created_at: string
          email: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      ping: {
        Args: Record<PropertyKey, never>
        Returns: string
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

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
