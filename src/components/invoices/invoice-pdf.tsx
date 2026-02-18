'use client'

import { useState } from 'react'
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from '@react-pdf/renderer'
import { InvoiceWithItems } from '@/types/database'
import { Button } from '@/components/ui/button'
import { Download, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import { createClient } from '@/lib/supabase/client'
import { savePdfUrlAction } from '@/actions/invoices'
import { toast } from 'sonner'

const currencySymbols: Record<string, string> = {
  USD: 'USD',
  EUR: 'EUR',
  GBP: 'GBP',
  CAD: 'CAD',
  AUD: 'AUD',
  JPY: 'JPY',
  PHP: 'PHP',
  INR: 'INR',
  SGD: 'SGD',
  MYR: 'MYR',
}

// PDF Styles
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: 'Helvetica',
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  logo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10b981',
  },
  invoiceTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#18181b',
    textAlign: 'right',
  },
  invoiceNumber: {
    fontSize: 12,
    color: '#71717a',
    textAlign: 'right',
    marginTop: 4,
  },
  currencyBadge: {
    fontSize: 10,
    color: '#0891b2',
    textAlign: 'right',
    marginTop: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#71717a',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  billTo: {
    marginBottom: 30,
  },
  clientName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#18181b',
    marginBottom: 4,
  },
  clientInfo: {
    fontSize: 10,
    color: '#52525b',
    lineHeight: 1.5,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  infoBlock: {
    width: '22%',
  },
  infoLabel: {
    fontSize: 9,
    color: '#71717a',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 11,
    color: '#18181b',
    fontWeight: 'bold',
  },
  servicePeriod: {
    backgroundColor: '#f4f4f5',
    padding: 10,
    borderRadius: 4,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  servicePeriodLabel: {
    fontSize: 9,
    color: '#71717a',
    marginRight: 8,
  },
  servicePeriodValue: {
    fontSize: 10,
    color: '#18181b',
  },
  table: {
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f4f4f5',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e4e4e7',
  },
  tableHeaderCell: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#52525b',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f4f4f5',
  },
  tableCell: {
    fontSize: 10,
    color: '#18181b',
  },
  descriptionCol: {
    width: '45%',
  },
  qtyCol: {
    width: '15%',
    textAlign: 'center',
  },
  priceCol: {
    width: '20%',
    textAlign: 'right',
  },
  totalCol: {
    width: '20%',
    textAlign: 'right',
  },
  totalsSection: {
    marginTop: 20,
    alignItems: 'flex-end',
  },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 6,
    width: 220,
  },
  totalsLabel: {
    fontSize: 10,
    color: '#71717a',
    width: 120,
  },
  totalsValue: {
    fontSize: 10,
    color: '#18181b',
    width: 100,
    textAlign: 'right',
  },
  discountValue: {
    fontSize: 10,
    color: '#dc2626',
    width: 100,
    textAlign: 'right',
  },
  totalsFinal: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: 10,
    borderTopWidth: 2,
    borderTopColor: '#18181b',
    width: 220,
    marginTop: 6,
  },
  totalsFinalLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#18181b',
    width: 120,
  },
  totalsFinalValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#18181b',
    width: 100,
    textAlign: 'right',
  },
  paymentMethod: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#ecfdf5',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  paymentMethodLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 6,
  },
  paymentMethodText: {
    fontSize: 10,
    color: '#065f46',
    lineHeight: 1.5,
  },
  notes: {
    marginTop: 15,
    padding: 15,
    backgroundColor: '#f9fafb',
    borderRadius: 4,
  },
  notesLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#71717a',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  notesText: {
    fontSize: 10,
    color: '#374151',
    lineHeight: 1.5,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
    textAlign: 'center',
    color: '#a1a1aa',
    fontSize: 9,
    borderTopWidth: 1,
    borderTopColor: '#e4e4e7',
    paddingTop: 20,
  },
})

// Invoice PDF Document
function InvoicePDFDocument({ invoice }: { invoice: InvoiceWithItems }) {
  const currencySymbol = currencySymbols[invoice.currency] || 'PHP'
  const currency = invoice.currency || 'PHP'

  const formatCurrency = (amount: number) => {
    return `${currencySymbol}${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  // Calculate discount amount for display
  const discountAmount = invoice.discount_type === 'percentage'
    ? (Number(invoice.subtotal) * Number(invoice.discount)) / 100
    : Number(invoice.discount)

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>Xiinko Services</Text>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <Text style={styles.invoiceNumber}>{invoice.invoice_number}</Text>
            <Text style={styles.currencyBadge}>Currency: {currency}</Text>
          </View>
        </View>

        {/* Bill To */}
        <View style={styles.billTo}>
          <Text style={styles.sectionTitle}>Bill To</Text>
          <Text style={styles.clientName}>{invoice.clients?.name}</Text>
          {invoice.clients?.email && (
            <Text style={styles.clientInfo}>{invoice.clients.email}</Text>
          )}
          {invoice.clients?.phone && (
            <Text style={styles.clientInfo}>{invoice.clients.phone}</Text>
          )}
          {invoice.clients?.billing_address && (
            <Text style={styles.clientInfo}>{invoice.clients.billing_address}</Text>
          )}
        </View>

        {/* Invoice Info */}
        <View style={styles.infoRow}>
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>Invoice Number</Text>
            <Text style={styles.infoValue}>{invoice.invoice_number}</Text>
          </View>
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>Issue Date</Text>
            <Text style={styles.infoValue}>
              {format(new Date(invoice.issue_date), 'MMM d, yyyy')}
            </Text>
          </View>
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>Due Date</Text>
            <Text style={styles.infoValue}>
              {format(new Date(invoice.due_date), 'MMM d, yyyy')}
            </Text>
          </View>
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>Status</Text>
            <Text style={styles.infoValue}>{invoice.status.toUpperCase()}</Text>
          </View>
        </View>

        {/* Service Period */}
        {(invoice.service_date_from || invoice.service_date_to) && (
          <View style={styles.servicePeriod}>
            <Text style={styles.servicePeriodLabel}>Service Period:</Text>
            <Text style={styles.servicePeriodValue}>
              {invoice.service_date_from && format(new Date(invoice.service_date_from), 'MMM d, yyyy')}
              {invoice.service_date_from && invoice.service_date_to && ' — '}
              {invoice.service_date_to && format(new Date(invoice.service_date_to), 'MMM d, yyyy')}
            </Text>
          </View>
        )}

        {/* Items Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.descriptionCol]}>
              Description
            </Text>
            <Text style={[styles.tableHeaderCell, styles.qtyCol]}>Qty</Text>
            <Text style={[styles.tableHeaderCell, styles.priceCol]}>
              Unit Price
            </Text>
            <Text style={[styles.tableHeaderCell, styles.totalCol]}>Total</Text>
          </View>
          {invoice.invoice_items?.map((item, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={[styles.tableCell, styles.descriptionCol]}>
                {item.description}
              </Text>
              <Text style={[styles.tableCell, styles.qtyCol]}>
                {item.quantity}
              </Text>
              <Text style={[styles.tableCell, styles.priceCol]}>
                {formatCurrency(item.unit_price)}
              </Text>
              <Text style={[styles.tableCell, styles.totalCol]}>
                {formatCurrency(item.total)}
              </Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsSection}>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Subtotal</Text>
            <Text style={styles.totalsValue}>
              {formatCurrency(invoice.subtotal)}
            </Text>
          </View>
          {Number(invoice.discount) > 0 && (
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>
                Discount {invoice.discount_type === 'percentage' ? `(${invoice.discount}%)` : ''}
              </Text>
              <Text style={styles.discountValue}>
                -{formatCurrency(discountAmount)}
              </Text>
            </View>
          )}
          {Number(invoice.tax) > 0 && (
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>
                Tax {invoice.tax_rate ? `(${invoice.tax_rate}%)` : ''}
              </Text>
              <Text style={styles.totalsValue}>
                {formatCurrency(invoice.tax)}
              </Text>
            </View>
          )}
          <View style={styles.totalsFinal}>
            <Text style={styles.totalsFinalLabel}>Total ({currency})</Text>
            <Text style={styles.totalsFinalValue}>
              {formatCurrency(invoice.total)}
            </Text>
          </View>
        </View>

        {/* Payment Method */}
        {invoice.payment_method && (
          <View style={styles.paymentMethod}>
            <Text style={styles.paymentMethodLabel}>
              Payment Method: {invoice.payment_method}
            </Text>
            {invoice.payment_details && (
              <Text style={styles.paymentMethodText}>{invoice.payment_details}</Text>
            )}
          </View>
        )}

        {/* Notes */}
        {invoice.notes && (
          <View style={styles.notes}>
            <Text style={styles.notesLabel}>Notes</Text>
            <Text style={styles.notesText}>{invoice.notes}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Thank you for your business!</Text>
        </View>
      </Page>
    </Document>
  )
}

interface InvoicePDFDownloadProps {
  invoice: InvoiceWithItems
  userId: string
}

export function InvoicePDFDownload({ invoice, userId }: InvoicePDFDownloadProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const supabase = createClient()

  const handleDownload = async () => {
    setIsGenerating(true)

    try {
      // Generate PDF blob
      const blob = await pdf(<InvoicePDFDocument invoice={invoice} />).toBlob()

      // Upload to Supabase Storage
      const filePath = `${userId}/${invoice.id}.pdf`
      const { error: uploadError } = await supabase.storage
        .from('invoices')
        .upload(filePath, blob, {
          contentType: 'application/pdf',
          upsert: true,
        })

      if (uploadError) {
        console.error('Upload error:', uploadError)
        // Still allow download even if upload fails
      } else {
        // Get public URL and save to database
        const { data: urlData } = supabase.storage
          .from('invoices')
          .getPublicUrl(filePath)

        if (urlData?.publicUrl) {
          await savePdfUrlAction(invoice.id, urlData.publicUrl)
        }
      }

      // Download the PDF
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${invoice.invoice_number}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      toast.success('PDF downloaded successfully')
    } catch (error) {
      console.error('PDF generation error:', error)
      toast.error('Failed to generate PDF')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Button
      onClick={handleDownload}
      disabled={isGenerating}
      variant="outline"
      className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white"
    >
      {isGenerating ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Download className="mr-2 h-4 w-4" />
      )}
      Download PDF
    </Button>
  )
}
