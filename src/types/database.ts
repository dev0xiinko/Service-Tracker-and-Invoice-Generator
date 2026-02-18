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
      clients: {
        Row: {
          id: string
          user_id: string
          name: string
          email: string | null
          phone: string | null
          billing_address: string | null
          notes: string | null
          status: 'active' | 'inactive'
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          email?: string | null
          phone?: string | null
          billing_address?: string | null
          notes?: string | null
          status?: 'active' | 'inactive'
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          email?: string | null
          phone?: string | null
          billing_address?: string | null
          notes?: string | null
          status?: 'active' | 'inactive'
          created_at?: string
        }
      }
      services: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          default_price: number
          billing_type: 'one_time' | 'recurring'
          interval: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | null
          active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          default_price?: number
          billing_type?: 'one_time' | 'recurring'
          interval?: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | null
          active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          default_price?: number
          billing_type?: 'one_time' | 'recurring'
          interval?: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | null
          active?: boolean
          created_at?: string
        }
      }
      invoices: {
        Row: {
          id: string
          user_id: string
          client_id: string
          invoice_number: string
          issue_date: string
          due_date: string
          subtotal: number
          tax: number
          tax_rate: number
          discount: number
          discount_type: 'fixed' | 'percentage'
          total: number
          currency: string
          service_date_from: string | null
          service_date_to: string | null
          notes: string | null
          payment_method: string | null
          payment_details: string | null
          status: 'draft' | 'sent' | 'paid' | 'overdue'
          pdf_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          client_id: string
          invoice_number?: string
          issue_date?: string
          due_date: string
          subtotal?: number
          tax?: number
          tax_rate?: number
          discount?: number
          discount_type?: 'fixed' | 'percentage'
          total?: number
          currency?: string
          service_date_from?: string | null
          service_date_to?: string | null
          notes?: string | null
          payment_method?: string | null
          payment_details?: string | null
          status?: 'draft' | 'sent' | 'paid' | 'overdue'
          pdf_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          client_id?: string
          invoice_number?: string
          issue_date?: string
          due_date?: string
          subtotal?: number
          tax?: number
          tax_rate?: number
          discount?: number
          discount_type?: 'fixed' | 'percentage'
          total?: number
          currency?: string
          service_date_from?: string | null
          service_date_to?: string | null
          notes?: string | null
          payment_method?: string | null
          payment_details?: string | null
          status?: 'draft' | 'sent' | 'paid' | 'overdue'
          pdf_url?: string | null
          created_at?: string
        }
      }
      invoice_items: {
        Row: {
          id: string
          invoice_id: string
          service_id: string | null
          description: string
          quantity: number
          unit_price: number
          total: number
        }
        Insert: {
          id?: string
          invoice_id: string
          service_id?: string | null
          description: string
          quantity?: number
          unit_price?: number
          total?: number
        }
        Update: {
          id?: string
          invoice_id?: string
          service_id?: string | null
          description?: string
          quantity?: number
          unit_price?: number
          total?: number
        }
      }
      payments: {
        Row: {
          id: string
          invoice_id: string
          amount: number
          payment_method: string | null
          reference: string | null
          paid_at: string
        }
        Insert: {
          id?: string
          invoice_id: string
          amount: number
          payment_method?: string | null
          reference?: string | null
          paid_at?: string
        }
        Update: {
          id?: string
          invoice_id?: string
          amount?: number
          payment_method?: string | null
          reference?: string | null
          paid_at?: string
        }
      }
    }
  }
}

// Convenience types
export type Client = Database['public']['Tables']['clients']['Row']
export type ClientInsert = Database['public']['Tables']['clients']['Insert']
export type ClientUpdate = Database['public']['Tables']['clients']['Update']

export type Service = Database['public']['Tables']['services']['Row']
export type ServiceInsert = Database['public']['Tables']['services']['Insert']
export type ServiceUpdate = Database['public']['Tables']['services']['Update']

export type Invoice = Database['public']['Tables']['invoices']['Row']
export type InvoiceInsert = Database['public']['Tables']['invoices']['Insert']
export type InvoiceUpdate = Database['public']['Tables']['invoices']['Update']

export type InvoiceItem = Database['public']['Tables']['invoice_items']['Row']
export type InvoiceItemInsert = Database['public']['Tables']['invoice_items']['Insert']
export type InvoiceItemUpdate = Database['public']['Tables']['invoice_items']['Update']

export type Payment = Database['public']['Tables']['payments']['Row']
export type PaymentInsert = Database['public']['Tables']['payments']['Insert']
export type PaymentUpdate = Database['public']['Tables']['payments']['Update']

// Extended types with relations
export type InvoiceWithClient = Invoice & {
  clients: Client
}

export type InvoiceWithItems = Invoice & {
  invoice_items: InvoiceItem[]
  clients: Client
}
