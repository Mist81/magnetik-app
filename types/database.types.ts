export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            users: {
                Row: {
                    id: string
                    email: string
                    phone: string | null
                    user_type: 'creator' | 'connector'
                    username: string | null
                    bio: string | null
                    location_city: string | null
                    location_country: string | null
                    latitude: number | null
                    longitude: number | null
                    is_premium: boolean
                    profile_photo_url: string | null
                    is_verified: boolean
                    last_active: string
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id: string
                    email: string
                    phone?: string | null
                    user_type?: 'creator' | 'connector'
                    username?: string | null
                    bio?: string | null
                    location_city?: string | null
                    location_country?: string | null
                    latitude?: number | null
                    longitude?: number | null
                    is_premium?: boolean
                    profile_photo_url?: string | null
                    is_verified?: boolean
                    last_active?: string
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    email?: string
                    phone?: string | null
                    user_type?: 'creator' | 'connector'
                    username?: string | null
                    bio?: string | null
                    location_city?: string | null
                    location_country?: string | null
                    latitude?: number | null
                    longitude?: number | null
                    is_premium?: boolean
                    profile_photo_url?: string | null
                    is_verified?: boolean
                    last_active?: string
                    created_at?: string
                    updated_at?: string
                }
            }
            swipes: {
                Row: {
                    id: string
                    user_id: string
                    target_user_id: string
                    swipe_type: 'like' | 'skip'
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    target_user_id: string
                    swipe_type: 'like' | 'skip'
                    created_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    target_user_id?: string
                    swipe_type?: 'like' | 'skip'
                    created_at?: string
                }
            }
            matches: {
                Row: {
                    id: string
                    user_id_1: string
                    user_id_2: string
                    matched_at: string
                    last_message_at: string | null
                    is_active: boolean
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id_1: string
                    user_id_2: string
                    matched_at?: string
                    last_message_at?: string | null
                    is_active?: boolean
                    created_at?: string
                }
                Update: {
                    id?: string
                    user_id_1?: string
                    user_id_2?: string
                    matched_at?: string
                    last_message_at?: string | null
                    is_active?: boolean
                    created_at?: string
                }
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            [_ in never]: never
        }
        Enums: {
            user_type: 'creator' | 'connector'
            swipe_type: 'like' | 'skip'
        }
    }
}
