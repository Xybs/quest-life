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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      attribute_milestones: {
        Row: {
          achieved_at: string
          id: string
          milestone_key: string
          user_id: string
        }
        Insert: {
          achieved_at?: string
          id?: string
          milestone_key: string
          user_id: string
        }
        Update: {
          achieved_at?: string
          id?: string
          milestone_key?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attribute_milestones_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      attributes: {
        Row: {
          focus: number
          intellect: number
          resilience: number
          strength: number
          updated_at: string
          user_id: string
          vitality: number
        }
        Insert: {
          focus?: number
          intellect?: number
          resilience?: number
          strength?: number
          updated_at?: string
          user_id: string
          vitality?: number
        }
        Update: {
          focus?: number
          intellect?: number
          resilience?: number
          strength?: number
          updated_at?: string
          user_id?: string
          vitality?: number
        }
        Relationships: [
          {
            foreignKeyName: "attributes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      avatar: {
        Row: {
          accessory_id: string | null
          background_color: string
          base_id: string
          body_color: string
          boots_id: string
          bottom_id: string
          created_at: string
          gender: string
          hair_color: string
          hair_id: string
          palette_boots: string
          palette_bottom: string
          palette_skin: string
          palette_top: string
          pants_color: string
          shirt_color: string
          shoes_color: string
          shorts: boolean
          top_id: string
          updated_at: string
          user_id: string
          weapon_id: string | null
        }
        Insert: {
          accessory_id?: string | null
          background_color?: string
          base_id?: string
          body_color?: string
          boots_id?: string
          bottom_id?: string
          created_at?: string
          gender?: string
          hair_color?: string
          hair_id?: string
          palette_boots?: string
          palette_bottom?: string
          palette_skin?: string
          palette_top?: string
          pants_color?: string
          shirt_color?: string
          shoes_color?: string
          shorts?: boolean
          top_id?: string
          updated_at?: string
          user_id: string
          weapon_id?: string | null
        }
        Update: {
          accessory_id?: string | null
          background_color?: string
          base_id?: string
          body_color?: string
          boots_id?: string
          bottom_id?: string
          created_at?: string
          gender?: string
          hair_color?: string
          hair_id?: string
          palette_boots?: string
          palette_bottom?: string
          palette_skin?: string
          palette_top?: string
          pants_color?: string
          shirt_color?: string
          shoes_color?: string
          shorts?: boolean
          top_id?: string
          updated_at?: string
          user_id?: string
          weapon_id?: string | null
        }
        Relationships: []
      }
      base: {
        Row: {
          created_at: string
          id: string
          level: number
          name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          level?: number
          name?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          level?: number
          name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "base_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      base_structures: {
        Row: {
          base_id: string
          id: string
          is_active: boolean
          level: number
          structure_key: string
          updated_at: string
          user_id: string
        }
        Insert: {
          base_id: string
          id?: string
          is_active?: boolean
          level?: number
          structure_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          base_id?: string
          id?: string
          is_active?: boolean
          level?: number
          structure_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "base_structures_base_id_fkey"
            columns: ["base_id"]
            isOneToOne: false
            referencedRelation: "base"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "base_structures_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bodies: {
        Row: {
          created_at: string
          id: string
          image_url: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          name?: string
        }
        Relationships: []
      }
      goals: {
        Row: {
          category: Database["public"]["Enums"]["goal_category"]
          created_at: string
          description: string | null
          id: string
          status: Database["public"]["Enums"]["goal_status"]
          title: string
          user_id: string
        }
        Insert: {
          category?: Database["public"]["Enums"]["goal_category"]
          created_at?: string
          description?: string | null
          id?: string
          status?: Database["public"]["Enums"]["goal_status"]
          title: string
          user_id: string
        }
        Update: {
          category?: Database["public"]["Enums"]["goal_category"]
          created_at?: string
          description?: string | null
          id?: string
          status?: Database["public"]["Enums"]["goal_status"]
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      habit_logs: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          current_count: number
          habit_id: string
          id: string
          log_date: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          current_count?: number
          habit_id: string
          id?: string
          log_date?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          current_count?: number
          habit_id?: string
          id?: string
          log_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_logs_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "habit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          attribute_category:
            | Database["public"]["Enums"]["attribute_category"]
            | null
          created_at: string
          description: string | null
          frequency: Database["public"]["Enums"]["habit_frequency"]
          id: string
          target_count: number
          title: string
          user_id: string
          xp_reward: number
        }
        Insert: {
          attribute_category?:
            | Database["public"]["Enums"]["attribute_category"]
            | null
          created_at?: string
          description?: string | null
          frequency?: Database["public"]["Enums"]["habit_frequency"]
          id?: string
          target_count?: number
          title: string
          user_id: string
          xp_reward?: number
        }
        Update: {
          attribute_category?:
            | Database["public"]["Enums"]["attribute_category"]
            | null
          created_at?: string
          description?: string | null
          frequency?: Database["public"]["Enums"]["habit_frequency"]
          id?: string
          target_count?: number
          title?: string
          user_id?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "habits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      heads: {
        Row: {
          created_at: string
          id: string
          image_url: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          name?: string
        }
        Relationships: []
      }
      mentor_log: {
        Row: {
          id: string
          message_content: string
          message_key: string
          shown_at: string
          user_id: string
        }
        Insert: {
          id?: string
          message_content: string
          message_key: string
          shown_at?: string
          user_id: string
        }
        Update: {
          id?: string
          message_content?: string
          message_key?: string
          shown_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mentor_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      npc_state: {
        Row: {
          last_interaction_at: string | null
          mentor_stage: number
          updated_at: string
          user_id: string
        }
        Insert: {
          last_interaction_at?: string | null
          mentor_stage?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          last_interaction_at?: string | null
          mentor_stage?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "npc_state_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar: string | null
          blocked: boolean
          blocked_at: string | null
          blocked_reason: string | null
          class: string
          class_changed_at: string | null
          created_at: string
          current_streak: number
          hp: number
          id: string
          initialized: boolean
          last_heal_at: string | null
          last_task_completed_at: string | null
          level: number
          longest_streak: number
          name: string
          password_temporary: boolean | null
          selected_body_id: string | null
          selected_head_id: string | null
          shards: number
          shield_active: boolean
          shield_used_at: string | null
          xp: number
        }
        Insert: {
          avatar?: string | null
          blocked?: boolean
          blocked_at?: string | null
          blocked_reason?: string | null
          class?: string
          class_changed_at?: string | null
          created_at?: string
          current_streak?: number
          hp?: number
          id: string
          initialized?: boolean
          last_heal_at?: string | null
          last_task_completed_at?: string | null
          level?: number
          longest_streak?: number
          name: string
          password_temporary?: boolean | null
          selected_body_id?: string | null
          selected_head_id?: string | null
          shards?: number
          shield_active?: boolean
          shield_used_at?: string | null
          xp?: number
        }
        Update: {
          avatar?: string | null
          blocked?: boolean
          blocked_at?: string | null
          blocked_reason?: string | null
          class?: string
          class_changed_at?: string | null
          created_at?: string
          current_streak?: number
          hp?: number
          id?: string
          initialized?: boolean
          last_heal_at?: string | null
          last_task_completed_at?: string | null
          level?: number
          longest_streak?: number
          name?: string
          password_temporary?: boolean | null
          selected_body_id?: string | null
          selected_head_id?: string | null
          shards?: number
          shield_active?: boolean
          shield_used_at?: string | null
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "profiles_selected_body_id_fkey"
            columns: ["selected_body_id"]
            isOneToOne: false
            referencedRelation: "bodies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_selected_head_id_fkey"
            columns: ["selected_head_id"]
            isOneToOne: false
            referencedRelation: "heads"
            referencedColumns: ["id"]
          },
        ]
      }
      reward_claims: {
        Row: {
          claimed_at: string
          id: string
          reward_id: string
          shards_spent: number
          user_id: string
        }
        Insert: {
          claimed_at?: string
          id?: string
          reward_id: string
          shards_spent: number
          user_id: string
        }
        Update: {
          claimed_at?: string
          id?: string
          reward_id?: string
          shards_spent?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_claims_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reward_claims_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      rewards: {
        Row: {
          created_at: string
          description: string | null
          id: string
          shard_cost: number
          title: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          shard_cost?: number
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          shard_cost?: number
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rewards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          attribute_category:
            | Database["public"]["Enums"]["attribute_category"]
            | null
          completed_at: string | null
          created_at: string
          difficulty: Database["public"]["Enums"]["task_difficulty"]
          due_date: string | null
          goal_id: string | null
          id: string
          status: Database["public"]["Enums"]["task_status"]
          title: string
          type: Database["public"]["Enums"]["task_type"]
          user_id: string
          xp_reward: number
        }
        Insert: {
          attribute_category?:
            | Database["public"]["Enums"]["attribute_category"]
            | null
          completed_at?: string | null
          created_at?: string
          difficulty?: Database["public"]["Enums"]["task_difficulty"]
          due_date?: string | null
          goal_id?: string | null
          id?: string
          status?: Database["public"]["Enums"]["task_status"]
          title: string
          type?: Database["public"]["Enums"]["task_type"]
          user_id: string
          xp_reward?: number
        }
        Update: {
          attribute_category?:
            | Database["public"]["Enums"]["attribute_category"]
            | null
          completed_at?: string | null
          created_at?: string
          difficulty?: Database["public"]["Enums"]["task_difficulty"]
          due_date?: string | null
          goal_id?: string | null
          id?: string
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
          type?: Database["public"]["Enums"]["task_type"]
          user_id?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "tasks_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      xp_history: {
        Row: {
          created_at: string
          id: string
          source: string
          user_id: string
          xp_amount: number
        }
        Insert: {
          created_at?: string
          id?: string
          source: string
          user_id: string
          xp_amount: number
        }
        Update: {
          created_at?: string
          id?: string
          source?: string
          user_id?: string
          xp_amount?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_daily_streaks: { Args: never; Returns: Json }
      check_attribute_progression: {
        Args: { p_user_id: string }
        Returns: Json
      }
      check_structure_progression: {
        Args: { p_user_id: string }
        Returns: Json
      }
      claim_reward: { Args: { p_reward_id: string }; Returns: Json }
      complete_task: { Args: { task_id: string }; Returns: Json }
      get_campfire_xp_bonus: { Args: { p_user_id: string }; Returns: number }
      get_weekly_summary: { Args: never; Returns: Json }
      increment_habit: { Args: { p_habit_id: string }; Returns: Json }
      initialize_player_rpg: { Args: { p_user_id: string }; Returns: undefined }
      reset_daily_tasks: { Args: never; Returns: undefined }
      use_healer_ability: { Args: never; Returns: Json }
    }
    Enums: {
      attribute_category:
        | "Força"
        | "Resistência"
        | "Intelecto"
        | "Foco"
        | "Vitalidade"
      goal_category: "Pessoal" | "Profissional"
      goal_status: "Ativa" | "Concluída"
      habit_frequency: "Diário" | "Semanal"
      task_difficulty: "Fácil" | "Média" | "Difícil"
      task_status: "Pendente" | "Concluída"
      task_type: "Única" | "Diária" | "Semanal"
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
      attribute_category: [
        "Força",
        "Resistência",
        "Intelecto",
        "Foco",
        "Vitalidade",
      ],
      goal_category: ["Pessoal", "Profissional"],
      goal_status: ["Ativa", "Concluída"],
      habit_frequency: ["Diário", "Semanal"],
      task_difficulty: ["Fácil", "Média", "Difícil"],
      task_status: ["Pendente", "Concluída"],
      task_type: ["Única", "Diária", "Semanal"],
    },
  },
} as const
