
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "audit_logs": {
                  Row: {
                    "action": string,"actor_id": string | null,"after_json": Json | null,"before_json": Json | null,"created_at": string,"entity_id": string | null,"entity_type": string,"id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"after_json"?: Json | null,"before_json"?: Json | null,"created_at"?: string,"entity_id"?: string | null,"entity_type": string,"id"?: string
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"after_json"?: Json | null,"before_json"?: Json | null,"created_at"?: string,"entity_id"?: string | null,"entity_type"?: string,"id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"categories": {
                  Row: {
                    "created_at": string,"description": string | null,"gender": Database["public"]['Enums']["gender"] | null,"id": string,"image_path": string | null,"is_active": boolean,"name": string,"slug": string,"sort_order": number,"theme": Database["public"]['Enums']["product_theme"]
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string | null,"gender"?: Database["public"]['Enums']["gender"] | null,"id"?: string,"image_path"?: string | null,"is_active"?: boolean,"name": string,"slug": string,"sort_order"?: number,"theme"?: Database["public"]['Enums']["product_theme"]
                  }
                  Update: {
                    "created_at"?: string,"description"?: string | null,"gender"?: Database["public"]['Enums']["gender"] | null,"id"?: string,"image_path"?: string | null,"is_active"?: boolean,"name"?: string,"slug"?: string,"sort_order"?: number,"theme"?: Database["public"]['Enums']["product_theme"]
                  }
                  Relationships: [
                    
                  ]
                },"content_blocks": {
                  Row: {
                    "block_key": string,"body": string | null,"cta_label": string | null,"cta_url": string | null,"id": string,"image_path": string | null,"is_active": boolean,"sort_order": number,"title": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "block_key": string,"body"?: string | null,"cta_label"?: string | null,"cta_url"?: string | null,"id"?: string,"image_path"?: string | null,"is_active"?: boolean,"sort_order"?: number,"title"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "block_key"?: string,"body"?: string | null,"cta_label"?: string | null,"cta_url"?: string | null,"id"?: string,"image_path"?: string | null,"is_active"?: boolean,"sort_order"?: number,"title"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"coupon_redemptions": {
                  Row: {
                    "coupon_id": string,"created_at": string,"customer_phone": string,"discount_tnd": number,"id": string,"order_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "coupon_id": string,"created_at"?: string,"customer_phone": string,"discount_tnd": number,"id"?: string,"order_id": string
                  }
                  Update: {
                    "coupon_id"?: string,"created_at"?: string,"customer_phone"?: string,"discount_tnd"?: number,"id"?: string,"order_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "coupon_redemptions_coupon_id_fkey"
      columns: ["coupon_id"]
isOneToOne: false
      referencedRelation: "coupons"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "coupon_redemptions_order_id_fkey"
      columns: ["order_id"]
isOneToOne: true
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"coupons": {
                  Row: {
                    "code": string,"created_at": string,"discount_type": Database["public"]['Enums']["discount_type"],"discount_value": number,"ends_at": string | null,"free_shipping": boolean,"id": string,"is_active": boolean,"minimum_order_tnd": number,"starts_at": string | null,"usage_limit": number | null,"used_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"discount_type": Database["public"]['Enums']["discount_type"],"discount_value": number,"ends_at"?: string | null,"free_shipping"?: boolean,"id"?: string,"is_active"?: boolean,"minimum_order_tnd"?: number,"starts_at"?: string | null,"usage_limit"?: number | null,"used_count"?: number
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"discount_type"?: Database["public"]['Enums']["discount_type"],"discount_value"?: number,"ends_at"?: string | null,"free_shipping"?: boolean,"id"?: string,"is_active"?: boolean,"minimum_order_tnd"?: number,"starts_at"?: string | null,"usage_limit"?: number | null,"used_count"?: number
                  }
                  Relationships: [
                    
                  ]
                },"newsletter_subscribers": {
                  Row: {
                    "consent_at": string,"email": string,"id": string,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "consent_at"?: string,"email": string,"id"?: string,"status"?: string
                  }
                  Update: {
                    "consent_at"?: string,"email"?: string,"id"?: string,"status"?: string
                  }
                  Relationships: [
                    
                  ]
                },"order_items": {
                  Row: {
                    "bottle_color": string | null,"id": string,"line_total_tnd": number,"order_id": string,"product_id": string | null,"product_name_snapshot": string,"quantity": number,"sku_snapshot": string,"unit_price_tnd": number,"variant_id": string | null,"volume_snapshot": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "bottle_color"?: string | null,"id"?: string,"line_total_tnd": number,"order_id": string,"product_id"?: string | null,"product_name_snapshot": string,"quantity": number,"sku_snapshot": string,"unit_price_tnd": number,"variant_id"?: string | null,"volume_snapshot"?: number | null
                  }
                  Update: {
                    "bottle_color"?: string | null,"id"?: string,"line_total_tnd"?: number,"order_id"?: string,"product_id"?: string | null,"product_name_snapshot"?: string,"quantity"?: number,"sku_snapshot"?: string,"unit_price_tnd"?: number,"variant_id"?: string | null,"volume_snapshot"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_variant_id_fkey"
      columns: ["variant_id"]
isOneToOne: false
      referencedRelation: "product_variants"
      referencedColumns: ["id"]
    }
                  ]
                },"order_status_history": {
                  Row: {
                    "changed_by": string | null,"created_at": string,"id": string,"new_status": Database["public"]['Enums']["order_status"],"note": string | null,"old_status": Database["public"]['Enums']["order_status"] | null,"order_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "changed_by"?: string | null,"created_at"?: string,"id"?: string,"new_status": Database["public"]['Enums']["order_status"],"note"?: string | null,"old_status"?: Database["public"]['Enums']["order_status"] | null,"order_id": string
                  }
                  Update: {
                    "changed_by"?: string | null,"created_at"?: string,"id"?: string,"new_status"?: Database["public"]['Enums']["order_status"],"note"?: string | null,"old_status"?: Database["public"]['Enums']["order_status"] | null,"order_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_status_history_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "address": string,"coupon_id": string | null,"created_at": string,"customer_id": string | null,"customer_name": string,"customer_note": string | null,"delegation": string | null,"discount_tnd": number,"email": string | null,"governorate": string,"id": string,"idempotency_key": string,"landmark": string | null,"order_number": string,"order_status": Database["public"]['Enums']["order_status"],"payment_method": string,"payment_status": Database["public"]['Enums']["payment_status"],"phone": string,"shipping_fee_tnd": number,"stock_released_at": string | null,"subtotal_tnd": number,"total_tnd": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address": string,"coupon_id"?: string | null,"created_at"?: string,"customer_id"?: string | null,"customer_name": string,"customer_note"?: string | null,"delegation"?: string | null,"discount_tnd"?: number,"email"?: string | null,"governorate": string,"id"?: string,"idempotency_key": string,"landmark"?: string | null,"order_number": string,"order_status"?: Database["public"]['Enums']["order_status"],"payment_method"?: string,"payment_status"?: Database["public"]['Enums']["payment_status"],"phone": string,"shipping_fee_tnd": number,"stock_released_at"?: string | null,"subtotal_tnd": number,"total_tnd": number,"updated_at"?: string
                  }
                  Update: {
                    "address"?: string,"coupon_id"?: string | null,"created_at"?: string,"customer_id"?: string | null,"customer_name"?: string,"customer_note"?: string | null,"delegation"?: string | null,"discount_tnd"?: number,"email"?: string | null,"governorate"?: string,"id"?: string,"idempotency_key"?: string,"landmark"?: string | null,"order_number"?: string,"order_status"?: Database["public"]['Enums']["order_status"],"payment_method"?: string,"payment_status"?: Database["public"]['Enums']["payment_status"],"phone"?: string,"shipping_fee_tnd"?: number,"stock_released_at"?: string | null,"subtotal_tnd"?: number,"total_tnd"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "orders_coupon_id_fkey"
      columns: ["coupon_id"]
isOneToOne: false
      referencedRelation: "coupons"
      referencedColumns: ["id"]
    }
                  ]
                },"product_images": {
                  Row: {
                    "alt_text": string,"created_at": string,"id": string,"is_primary": boolean,"product_id": string,"sort_order": number,"storage_path": string
                  }
                  ComputedFields: never
                  Insert: {
                    "alt_text"?: string,"created_at"?: string,"id"?: string,"is_primary"?: boolean,"product_id": string,"sort_order"?: number,"storage_path": string
                  }
                  Update: {
                    "alt_text"?: string,"created_at"?: string,"id"?: string,"is_primary"?: boolean,"product_id"?: string,"sort_order"?: number,"storage_path"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_images_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_notes": {
                  Row: {
                    "id": string,"note_name": string,"note_type": Database["public"]['Enums']["note_type"],"product_id": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"note_name": string,"note_type": Database["public"]['Enums']["note_type"],"product_id": string,"sort_order"?: number
                  }
                  Update: {
                    "id"?: string,"note_name"?: string,"note_type"?: Database["public"]['Enums']["note_type"],"product_id"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_notes_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_variants": {
                  Row: {
                    "compare_at_price_tnd": number | null,"created_at": string,"id": string,"is_active": boolean,"is_default": boolean,"low_stock_threshold": number,"price_tnd": number,"product_id": string,"sku": string,"stock_qty": number,"volume_ml": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "compare_at_price_tnd"?: number | null,"created_at"?: string,"id"?: string,"is_active"?: boolean,"is_default"?: boolean,"low_stock_threshold"?: number,"price_tnd": number,"product_id": string,"sku": string,"stock_qty"?: number,"volume_ml"?: number | null
                  }
                  Update: {
                    "compare_at_price_tnd"?: number | null,"created_at"?: string,"id"?: string,"is_active"?: boolean,"is_default"?: boolean,"low_stock_threshold"?: number,"price_tnd"?: number,"product_id"?: string,"sku"?: string,"stock_qty"?: number,"volume_ml"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_variants_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"products": {
                  Row: {
                    "category_id": string | null,"created_at": string,"description": string | null,"gender": Database["public"]['Enums']["gender"] | null,"id": string,"inspiration_profile": string | null,"is_demo": boolean,"is_featured": boolean,"name": string,"product_type": Database["public"]['Enums']["product_type"],"scent_family": string | null,"seo_description": string | null,"seo_title": string | null,"short_description": string | null,"sku_base": string | null,"slug": string,"status": Database["public"]['Enums']["product_status"],"theme": Database["public"]['Enums']["product_theme"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: string | null,"created_at"?: string,"description"?: string | null,"gender"?: Database["public"]['Enums']["gender"] | null,"id"?: string,"inspiration_profile"?: string | null,"is_demo"?: boolean,"is_featured"?: boolean,"name": string,"product_type"?: Database["public"]['Enums']["product_type"],"scent_family"?: string | null,"seo_description"?: string | null,"seo_title"?: string | null,"short_description"?: string | null,"sku_base"?: string | null,"slug": string,"status"?: Database["public"]['Enums']["product_status"],"theme"?: Database["public"]['Enums']["product_theme"],"updated_at"?: string
                  }
                  Update: {
                    "category_id"?: string | null,"created_at"?: string,"description"?: string | null,"gender"?: Database["public"]['Enums']["gender"] | null,"id"?: string,"inspiration_profile"?: string | null,"is_demo"?: boolean,"is_featured"?: boolean,"name"?: string,"product_type"?: Database["public"]['Enums']["product_type"],"scent_family"?: string | null,"seo_description"?: string | null,"seo_title"?: string | null,"short_description"?: string | null,"sku_base"?: string | null,"slug"?: string,"status"?: Database["public"]['Enums']["product_status"],"theme"?: Database["public"]['Enums']["product_theme"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "products_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_url": string | null,"created_at": string,"first_name": string | null,"id": string,"last_name": string | null,"phone": string | null,"role": Database["public"]['Enums']["app_role"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"created_at"?: string,"first_name"?: string | null,"id": string,"last_name"?: string | null,"phone"?: string | null,"role"?: Database["public"]['Enums']["app_role"],"updated_at"?: string
                  }
                  Update: {
                    "avatar_url"?: string | null,"created_at"?: string,"first_name"?: string | null,"id"?: string,"last_name"?: string | null,"phone"?: string | null,"role"?: Database["public"]['Enums']["app_role"],"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"rate_limits": {
                  Row: {
                    "hits": number,"key": string,"window_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "hits"?: number,"key": string,"window_start"?: string
                  }
                  Update: {
                    "hits"?: number,"key"?: string,"window_start"?: string
                  }
                  Relationships: [
                    
                  ]
                },"reviews": {
                  Row: {
                    "body": string | null,"created_at": string,"display_name": string,"id": string,"order_id": string | null,"product_id": string,"rating": number,"status": Database["public"]['Enums']["review_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string | null,"created_at"?: string,"display_name": string,"id"?: string,"order_id"?: string | null,"product_id": string,"rating": number,"status"?: Database["public"]['Enums']["review_status"]
                  }
                  Update: {
                    "body"?: string | null,"created_at"?: string,"display_name"?: string,"id"?: string,"order_id"?: string | null,"product_id"?: string,"rating"?: number,"status"?: Database["public"]['Enums']["review_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "reviews_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reviews_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"shipping_zones": {
                  Row: {
                    "delegation": string | null,"eta_text": string | null,"fee_tnd": number,"free_from_tnd": number | null,"governorate": string,"id": string,"is_active": boolean,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "delegation"?: string | null,"eta_text"?: string | null,"fee_tnd"?: number,"free_from_tnd"?: number | null,"governorate": string,"id"?: string,"is_active"?: boolean,"sort_order"?: number
                  }
                  Update: {
                    "delegation"?: string | null,"eta_text"?: string | null,"fee_tnd"?: number,"free_from_tnd"?: number | null,"governorate"?: string,"id"?: string,"is_active"?: boolean,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"site_settings": {
                  Row: {
                    "is_public": boolean,"key": string,"updated_at": string,"updated_by": string | null,"value_json": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "is_public"?: boolean,"key": string,"updated_at"?: string,"updated_by"?: string | null,"value_json"?: NonNullable<Json>
                  }
                  Update: {
                    "is_public"?: boolean,"key"?: string,"updated_at"?: string,"updated_by"?: string | null,"value_json"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                },"stock_movements": {
                  Row: {
                    "actor_id": string | null,"created_at": string,"id": string,"movement_type": Database["public"]['Enums']["stock_movement_type"],"order_id": string | null,"quantity_delta": number,"reason": string,"variant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id"?: string | null,"created_at"?: string,"id"?: string,"movement_type": Database["public"]['Enums']["stock_movement_type"],"order_id"?: string | null,"quantity_delta": number,"reason": string,"variant_id": string
                  }
                  Update: {
                    "actor_id"?: string | null,"created_at"?: string,"id"?: string,"movement_type"?: Database["public"]['Enums']["stock_movement_type"],"order_id"?: string | null,"quantity_delta"?: number,"reason"?: string,"variant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "stock_movements_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "stock_movements_variant_id_fkey"
      columns: ["variant_id"]
isOneToOne: false
      referencedRelation: "product_variants"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "customer_summaries": {
                  Row: {
                    "customer_name": string | null,"delivered_count": number,"delivered_total_tnd": number,"email": string | null,"governorate": string | null,"last_order_at": string | null,"orders_count": number,"phone": string
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "adjust_stock":
{ Args: { "p_delta": number,"p_reason": string,"p_type"?: Database["public"]['Enums']["stock_movement_type"],"p_variant_id": string }; Returns: number
                           },
"allowed_order_transitions":
{ Args: { "p_status": Database["public"]['Enums']["order_status"] }; Returns: (Database["public"]['Enums']["order_status"])[]
                           },
"compute_order_totals":
{ Args: { "p_coupon_code": string,"p_governorate": string,"p_lock": boolean,"p_subtotal": number }; Returns: Json
                           },
"has_role":
{ Args: { "p_roles": (Database["public"]['Enums']["app_role"])[] }; Returns: boolean
                           },
"is_catalog_editor":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_staff":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_store_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"normalize_cart_items":
{ Args: { "p_items": Json }; Returns: Json
                           },
"order_confirmation":
{ Args: { "p_reference": string }; Returns: Json
                           },
"place_guest_order":
{ Args: { "p_order": Json }; Returns: Json
                           },
"quote_cart":
{ Args: { "p_coupon_code": string,"p_governorate": string,"p_items": Json }; Returns: Json
                           },
"rate_limit_hit":
{ Args: { "p_key": string,"p_max": number,"p_window_seconds": number }; Returns: boolean
                           },
"set_order_status":
{ Args: { "p_note"?: string,"p_order_id": string,"p_status": Database["public"]['Enums']["order_status"] }; Returns: Database["public"]['Enums']["order_status"]
                           },
"set_user_role":
{ Args: { "p_role": Database["public"]['Enums']["app_role"],"p_user_id": string }; Returns: undefined
                           },
"track_order":
{ Args: { "p_phone": string,"p_reference": string }; Returns: Json
                           }
          }
          Enums: {
            "app_role": "owner"|"admin"|"manager"|"fulfillment"|"customer","discount_type": "percent"|"fixed","gender": "femme"|"homme"|"mixte","note_type": "top"|"heart"|"base","order_status": "pending"|"confirmed"|"preparing"|"shipped"|"delivered"|"cancelled"|"failed_delivery"|"returned","payment_status": "unpaid"|"paid"|"refunded","product_status": "draft"|"published"|"archived","product_theme": "obsidian"|"amber"|"ivory"|"rose","product_type": "inspired_profile"|"original_creation","review_status": "pending"|"approved"|"rejected","stock_movement_type": "in"|"out"|"reservation"|"release"|"correction"|"return"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "app_role": ["owner", "admin", "manager", "fulfillment", "customer"],"discount_type": ["percent", "fixed"],"gender": ["femme", "homme", "mixte"],"note_type": ["top", "heart", "base"],"order_status": ["pending", "confirmed", "preparing", "shipped", "delivered", "cancelled", "failed_delivery", "returned"],"payment_status": ["unpaid", "paid", "refunded"],"product_status": ["draft", "published", "archived"],"product_theme": ["obsidian", "amber", "ivory", "rose"],"product_type": ["inspired_profile", "original_creation"],"review_status": ["pending", "approved", "rejected"],"stock_movement_type": ["in", "out", "reservation", "release", "correction", "return"]
          }
        }
} as const
