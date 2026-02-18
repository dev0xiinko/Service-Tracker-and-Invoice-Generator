'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { InvoiceInsert, InvoiceUpdate, InvoiceItemInsert } from '@/types/database'

export async function createInvoiceAction(
  invoiceData: Omit<InvoiceInsert, 'user_id' | 'invoice_number'>,
  items: Omit<InvoiceItemInsert, 'invoice_id'>[]
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Calculate totals
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0)
  
  // Calculate discount
  const discountAmount = invoiceData.discount_type === 'percentage'
    ? (subtotal * (invoiceData.discount || 0)) / 100
    : (invoiceData.discount || 0)
  
  const afterDiscount = subtotal - discountAmount
  
  // Calculate tax
  const taxRate = invoiceData.tax_rate || 0
  const tax = (afterDiscount * taxRate) / 100
  
  const total = afterDiscount + tax

  // Create invoice
  const { data: invoice, error: invoiceError } = await supabase
    .from('invoices')
    .insert({
      ...invoiceData,
      user_id: user.id,
      subtotal,
      tax,
      total,
    })
    .select()
    .single()

  if (invoiceError) {
    return { error: invoiceError.message }
  }

  // Create invoice items
  const itemsWithInvoiceId = items.map(item => ({
    ...item,
    invoice_id: invoice.id,
    total: item.quantity * item.unit_price,
  }))

  const { error: itemsError } = await supabase
    .from('invoice_items')
    .insert(itemsWithInvoiceId)

  if (itemsError) {
    // Rollback invoice creation
    await supabase.from('invoices').delete().eq('id', invoice.id)
    return { error: itemsError.message }
  }

  revalidatePath('/invoices')
  return { data: invoice }
}

export async function updateInvoiceAction(
  id: string,
  invoiceData: Omit<InvoiceUpdate, 'user_id' | 'id'>,
  items?: Omit<InvoiceItemInsert, 'invoice_id'>[]
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // If items are provided, recalculate totals and update items
  if (items) {
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0)
    const tax = invoiceData.tax || 0
    const total = subtotal + tax

    // Delete existing items
    await supabase.from('invoice_items').delete().eq('invoice_id', id)

    // Insert new items
    const itemsWithInvoiceId = items.map(item => ({
      ...item,
      invoice_id: id,
      total: item.quantity * item.unit_price,
    }))

    const { error: itemsError } = await supabase
      .from('invoice_items')
      .insert(itemsWithInvoiceId)

    if (itemsError) {
      return { error: itemsError.message }
    }

    invoiceData.subtotal = subtotal
    invoiceData.total = total
  }

  const { data: invoice, error } = await supabase
    .from('invoices')
    .update(invoiceData)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/invoices')
  revalidatePath(`/invoices/${id}`)
  return { data: invoice }
}

export async function deleteInvoiceAction(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('invoices')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/invoices')
  return { success: true }
}

export async function updateInvoiceStatusAction(id: string, status: 'draft' | 'sent' | 'paid' | 'overdue') {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: invoice, error } = await supabase
    .from('invoices')
    .update({ status })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/invoices')
  revalidatePath(`/invoices/${id}`)
  return { data: invoice }
}

export async function savePdfUrlAction(id: string, pdfUrl: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('invoices')
    .update({ pdf_url: pdfUrl })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/invoices/${id}`)
  return { success: true }
}

export async function recordPaymentAction(invoiceId: string, amount: number, paymentMethod?: string, reference?: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: payment, error } = await supabase
    .from('payments')
    .insert({
      invoice_id: invoiceId,
      amount,
      payment_method: paymentMethod,
      reference,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  // Update invoice status to paid
  await supabase
    .from('invoices')
    .update({ status: 'paid' })
    .eq('id', invoiceId)
    .eq('user_id', user.id)

  revalidatePath('/invoices')
  revalidatePath(`/invoices/${invoiceId}`)
  return { data: payment }
}
