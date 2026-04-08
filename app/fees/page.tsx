'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import {
  studentFeeApi,
  feeReceiptApi,
  feeStructureApi,
  StudentFee,
  FeeReceipt,
  FeeStructure,
} from '@/lib/api/fees'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import {
  Download,
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Calendar,
  FileText,
  Receipt,
  ArrowLeft,
  Wallet,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Printer,
  IndianRupee,
  Building2,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Helpers ──────────────────────────────────────────────────────────

function getTermName(fee: StudentFee): string {
  if (!fee.term_id) return 'Unknown Term'
  return typeof fee.term_id === 'string' ? fee.term_id : fee.term_id.name
}

function getTermDueDate(fee: StudentFee): string {
  if (!fee.term_id) return fee.due_date
  return typeof fee.term_id === 'string' ? fee.due_date : fee.term_id.due_date
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatDateShort(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function getReceiptTermName(receipt: FeeReceipt): string {
  if (!receipt.term_id) return 'N/A'
  return typeof receipt.term_id === 'string' ? receipt.term_id : receipt.term_id.name
}

// ─── Status Badge ─────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'paid':
      return <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">Paid</Badge>
    case 'pending':
      return <Badge className="bg-blue-50 text-blue-700 border border-blue-200 font-semibold">Pending</Badge>
    case 'overdue':
      return <Badge className="bg-rose-50 text-rose-700 border border-rose-200 font-semibold">Overdue</Badge>
    case 'partial':
      return <Badge className="bg-amber-50 text-amber-700 border border-amber-200 font-semibold">Partial</Badge>
    default:
      return null
  }
}

// ─── Loading Skeleton ─────────────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-xl border border-slate-200 p-6 bg-white">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-14 w-14 rounded-xl bg-slate-200" />
            <div className="space-y-2 flex-1">
              <div className="h-5 bg-slate-200 rounded w-1/3" />
              <div className="h-4 bg-slate-100 rounded w-1/4" />
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {[1, 2, 3].map((j) => (
              <div key={j} className="h-20 bg-slate-100 rounded-lg" />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────

export default function FeesPage() {
  const { user } = useAuth()

  const [studentFees, setStudentFees] = useState<StudentFee[]>([])
  const [receipts, setReceipts] = useState<FeeReceipt[]>([])
  const [feeStructure, setFeeStructure] = useState<FeeStructure | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [expandedReceipt, setExpandedReceipt] = useState<string | null>(null)
  const [selectedYear, setSelectedYear] = useState<string>('all')

  // ── Fetch data ───────────────────────────────────────────────────────

  const fetchData = useCallback(async () => {
    if (!user?.studentId) return
    setLoading(true)
    setError(null)
    try {
      const [feesRes, receiptsRes] = await Promise.all([
        studentFeeApi.getByStudentId(user.studentId),
        feeReceiptApi.getByStudentId(user.studentId),
      ])

      if (feesRes.success && feesRes.data) {
        setStudentFees(feesRes.data)
      } else {
        setError(feesRes.error || feesRes.message || 'Failed to load fee data')
      }

      if (receiptsRes.success && receiptsRes.data) {
        setReceipts(receiptsRes.data)
      }
{console.log(user)}
      // Fetch fee structure for the student's class
      if (user.classId) {
        const structRes = await feeStructureApi.getByClass(user.classId, {
          academic_year: user.academicYear || undefined,
          // academic_year: user.academicYear || user.academic_year_ ||  undefined,
          status: 'active',
          
        })
        console.log('Fetched fee structure:', structRes)
        if (structRes.success && structRes.data && structRes.data.length > 0) {
          setFeeStructure(structRes.data[0])
        }
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // ── Derived state ────────────────────────────────────────────────────

  const academicYears = Array.from(new Set(studentFees.map((f) => f.academic_year))).sort().reverse()

  const filtered = selectedYear === 'all'
    ? studentFees
    : studentFees.filter((f) => f.academic_year === selectedYear)

  const totalPaid = filtered.reduce(
    (acc, f) => (f.status === 'paid' || f.status === 'partial' ? acc + f.paid_amount : acc), 0
  )
  const totalDue = filtered.reduce(
    (acc, f) =>
      f.status === 'pending' || f.status === 'overdue' || f.status === 'partial'
        ? acc + f.due_amount
        : acc,
    0
  )
  const totalFees = totalPaid + totalDue
  const paidPercentage = totalFees > 0 ? (totalPaid / totalFees) * 100 : 0

  const pendingPayments = filtered.filter((f) => f.status === 'pending' || f.status === 'overdue' || f.status === 'partial')
  const overduePayments = filtered.filter((f) => f.status === 'overdue')
  const paidPayments = filtered.filter((f) => f.status === 'paid')

  // ── Render ───────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">

        {/* Back */}
        <div className="mb-6">
          <Button asChild variant="ghost" size="sm" className="text-slate-600 hover:text-slate-900 hover:bg-orange-400">
            <Link href="/dashboard" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
        </div>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">Fee Management</h1>
                <p className="text-slate-600 mt-1">
                  {user?.instituteName || 'Complete financial overview and payment history'}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchData}
              disabled={loading}
              className="border-slate-300 bg-white"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              <span className="ml-2 hidden sm:inline">Refresh</span>
            </Button>
          </div>

          {/* Year Filter */}
          {academicYears.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Academic Year:
                </span>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() => setSelectedYear('all')}
                    variant={selectedYear === 'all' ? 'default' : 'outline'}
                    size="sm"
                    className={cn(
                      'rounded-lg font-medium transition-all',
                      selectedYear === 'all'
                        ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md'
                        : 'border-slate-300 text-slate-700 hover:bg-slate-50 bg-white'
                    )}
                  >
                    All Years
                  </Button>
                  {academicYears.map((year) => (
                    <Button
                      key={year}
                      onClick={() => setSelectedYear(year)}
                      variant={selectedYear === year ? 'default' : 'outline'}
                      size="sm"
                      className={cn(
                        'rounded-lg font-medium transition-all',
                        selectedYear === year
                          ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md'
                          : 'border-slate-300 text-slate-700 hover:bg-orange-400 hover:text-black bg-white'
                      )}
                    >
                      {year}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Error state */}
        {error && (
          <div className="mb-6 rounded-xl border-2 border-rose-200 bg-rose-50 p-4 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 flex-shrink-0" />
            <p className="text-sm text-rose-800">{error}</p>
            <Button size="sm" variant="outline" onClick={fetchData} className="ml-auto border-rose-300">
              Retry
            </Button>
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card className="border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-600">Total Fee Amount</CardTitle>
                <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
                  <Wallet className="h-5 w-5 text-slate-700" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-1">
                <IndianRupee className="h-6 w-6 text-slate-900 mt-1" />
                <span className="text-3xl font-bold text-slate-900">
                  {loading ? '—' : totalFees.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-2">Academic year fees</p>
            </CardContent>
          </Card>

          <Card className="border-emerald-200 bg-gradient-to-br from-white to-emerald-50/30 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-600">Amount Paid</CardTitle>
                <div className="h-10 w-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-1">
                <IndianRupee className="h-6 w-6 text-emerald-600 mt-1" />
                <span className="text-3xl font-bold text-emerald-600">
                  {loading ? '—' : totalPaid.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-2">{paidPayments.length} successful payments</p>
            </CardContent>
          </Card>

          <Card className="border-rose-200 bg-gradient-to-br from-white to-rose-50/30 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-600">Amount Due</CardTitle>
                <div className="h-10 w-10 rounded-lg bg-rose-100 flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-rose-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-1">
                <IndianRupee className="h-6 w-6 text-rose-600 mt-1" />
                <span className="text-3xl font-bold text-rose-600">
                  {loading ? '—' : totalDue.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-2">{pendingPayments.length} pending payments</p>
            </CardContent>
          </Card>

          <Card className="border-blue-200 bg-gradient-to-br from-white to-blue-50/30 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-600">Payment Progress</CardTitle>
                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {loading ? '—' : `${Math.round(paidPercentage)}%`}
              </div>
              <Progress value={paidPercentage} className="mt-3 h-2 bg-slate-200" />
              <p className="text-xs text-slate-500 mt-2">of total fees paid</p>
            </CardContent>
          </Card>
        </div>

        {/* Overdue Alert */}
        {!loading && overduePayments.length > 0 && (
          <div className="mb-8 rounded-xl border-2 border-rose-200 bg-gradient-to-r from-rose-50 to-orange-50 p-6 shadow-md">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-xl bg-rose-100 flex items-center justify-center flex-shrink-0 shadow-sm">
                <AlertCircle className="h-6 w-6 text-rose-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-rose-900 text-lg mb-2">⚠️ Attention: Overdue Payments</h3>
                <p className="text-sm text-rose-800 mb-4">
                  You have {overduePayments.length} overdue payment{overduePayments.length > 1 ? 's' : ''}.
                  Please settle immediately to avoid additional late fees.
                </p>
                <div className="flex flex-wrap gap-2">
                  {overduePayments.map((fee) => (
                    <div key={fee._id} className="bg-white border border-rose-200 rounded-lg px-4 py-2 shadow-sm">
                      <p className="text-xs font-semibold text-slate-700">{getTermName(fee)}</p>
                      <p className="text-sm font-bold text-rose-700">₹{fee.due_amount.toLocaleString('en-IN')}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto bg-white border border-slate-200 p-1">
            <TabsTrigger value="pending" className="gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-500 data-[state=active]:text-white">
              <Clock className="h-4 w-4" />
              <span className="hidden sm:inline">Pending</span>
              {pendingPayments.length > 0 && (
                <Badge variant="secondary" className="ml-1 bg-rose-100 text-rose-700 hover:bg-rose-100">
                  {pendingPayments.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="paid" className="gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-500 data-[state=active]:text-white">
              <CheckCircle2 className="h-4 w-4" />
              <span className="hidden sm:inline">Paid</span>
            </TabsTrigger>
            <TabsTrigger value="structure" className="gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-500 data-[state=active]:text-white">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Structure</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-500 data-[state=active]:text-white">
              <Receipt className="h-4 w-4" />
              <span className="hidden sm:inline">History</span>
            </TabsTrigger>
          </TabsList>

          {/* ── Pending Tab ── */}
          <TabsContent value="pending" className="space-y-4">
            <Card className="border-slate-200 shadow-md bg-white">
              <CardHeader className="bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-200">
                <CardTitle className="text-xl font-bold text-slate-900">Pending & Overdue Payments</CardTitle>
                <CardDescription className="text-slate-600">Review your outstanding payments</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {loading ? (
                  <LoadingSkeleton />
                ) : pendingPayments.length > 0 ? (
                  <div className="space-y-4">
                    {pendingPayments.map((fee) => (
                      <div
                        key={fee._id}
                        className={cn(
                          'rounded-xl border-2 p-6 transition-all shadow-sm hover:shadow-md',
                          fee.status === 'overdue'
                            ? 'border-rose-300 bg-gradient-to-br from-rose-50 to-orange-50'
                            : fee.status === 'partial'
                            ? 'border-amber-300 bg-gradient-to-br from-amber-50 to-yellow-50'
                            : 'border-slate-200 bg-white'
                        )}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                          <div className="flex items-center gap-4">
                            <div
                              className={cn(
                                'h-14 w-14 rounded-xl flex items-center justify-center shadow-sm',
                                fee.status === 'overdue' ? 'bg-rose-100' : fee.status === 'partial' ? 'bg-amber-100' : 'bg-blue-100'
                              )}
                            >
                              <FileText
                                className={cn(
                                  'h-7 w-7',
                                  fee.status === 'overdue' ? 'text-rose-600' : fee.status === 'partial' ? 'text-amber-600' : 'text-blue-600'
                                )}
                              />
                            </div>
                            <div>
                              <div className="font-bold text-lg text-slate-900">{getTermName(fee)}</div>
                              <p className="text-sm text-slate-600 mt-1">
                                {fee.academic_year}
                                {user?.className && ` • ${user.className}`}
                              </p>
                            </div>
                          </div>
                          <StatusBadge status={fee.status} />
                        </div>

                        <div className="grid sm:grid-cols-3 gap-4 mb-6">
                          <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-sm">
                            <p className="text-xs font-semibold text-slate-600 mb-2">Total Amount</p>
                            <div className="flex items-baseline gap-1">
                              <IndianRupee className="h-5 w-5 text-slate-700" />
                              <span className="text-2xl font-bold text-slate-900">{fee.total_amount.toLocaleString('en-IN')}</span>
                            </div>
                          </div>
                          {fee.paid_amount > 0 && (
                            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 shadow-sm">
                              <p className="text-xs font-semibold text-emerald-700 mb-2">Amount Paid</p>
                              <div className="flex items-baseline gap-1">
                                <IndianRupee className="h-5 w-5 text-emerald-600" />
                                <span className="text-2xl font-bold text-emerald-600">{fee.paid_amount.toLocaleString('en-IN')}</span>
                              </div>
                            </div>
                          )}
                          <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 shadow-sm">
                            <p className="text-xs font-semibold text-rose-700 mb-2">Balance Due</p>
                            <div className="flex items-baseline gap-1">
                              <IndianRupee className="h-5 w-5 text-rose-600" />
                              <span className="text-2xl font-bold text-rose-600">{fee.due_amount.toLocaleString('en-IN')}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-white border border-slate-200 mb-4">
                          <div className="flex items-center gap-3">
                            <Calendar className="h-5 w-5 text-slate-500" />
                            <div>
                              <p className="text-sm font-semibold text-slate-700">Payment Due Date</p>
                              <p className="text-sm text-slate-600">{formatDate(getTermDueDate(fee))}</p>
                            </div>
                          </div>
                          {fee.late_fee_applied && fee.late_fee_applied > 0 && (
                            <Badge className="bg-rose-100 text-rose-700 border border-rose-200 font-semibold">
                              +₹{fee.late_fee_applied.toLocaleString('en-IN')} Late Fee
                            </Badge>
                          )}
                        </div>

                        {/* Fee breakdown */}
                        {/* {fee.fee_snapshot && fee.fee_snapshot.length > 0 && (
                          <div className="mb-4 space-y-2">
                            {fee.fee_snapshot.map((item, idx) => (
                              <div key={idx} className="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-50 border border-slate-100">
                                <div>
                                  <p className="font-medium text-slate-900 text-sm">{item.name}</p>
                                  <p className="text-xs text-slate-500 capitalize">{item.frequency?.replace('_', ' ')}</p>
                                </div>
                                <div className="flex items-baseline gap-1">
                                  <IndianRupee className="h-3.5 w-3.5 text-slate-700" />
                                  <span className="font-bold text-slate-900 text-sm">{item.amount.toLocaleString('en-IN')}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )} */}

                        <div className="flex flex-col sm:flex-row gap-3">
                          {/* <Button className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-semibold shadow-md hover:shadow-lg transition-all">
                            <CreditCard className="h-4 w-4 mr-2" />
                            Pay Now
                          </Button> */}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4 shadow-sm">
                      <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">All Payments Complete!</h3>
                    <p className="text-slate-600">You have no pending payments at the moment.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Paid Tab ── */}
          <TabsContent value="paid" className="space-y-4">
            <Card className="border-slate-200 shadow-md bg-white">
              <CardHeader className="bg-gradient-to-r from-emerald-50 to-green-50 border-b border-slate-200">
                <CardTitle className="text-xl font-bold text-slate-900">Payment Receipts</CardTitle>
                <CardDescription className="text-slate-600">Download or print your payment receipts</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {loading ? (
                  <LoadingSkeleton />
                ) : receipts.length > 0 ? (
                  <div className="space-y-3">
                    {receipts.map((receipt) => {
                      const sfFee = typeof receipt.student_fee_id === 'object' ? receipt.student_fee_id : null
                      return (
                        <Card key={receipt._id} className="border-slate-200 hover:shadow-md transition-all bg-white">
                          <CardContent className="pt-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                              <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0 shadow-sm">
                                  <Receipt className="h-6 w-6 text-emerald-600" />
                                </div>
                                <div>
                                  <div className="font-bold text-slate-900">{getReceiptTermName(receipt)}</div>
                                  <p className="text-sm text-slate-600">
                                    {sfFee ? sfFee.academic_year : ''} {user?.className && `• ${user.className}`}
                                  </p>
                                  <p className="text-xs text-slate-500 mt-1">Receipt: {receipt.receipt_number}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <StatusBadge status={sfFee?.status || 'paid'} />
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => setExpandedReceipt(expandedReceipt === receipt._id ? null : receipt._id)}
                                  className="hover:bg-slate-100"
                                >
                                  {expandedReceipt === receipt._id ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                                </Button>
                              </div>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-4 mb-4">
                              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                                <p className="text-xs font-semibold text-slate-600 mb-1">Amount Paid</p>
                                <div className="flex items-baseline gap-1">
                                  <IndianRupee className="h-4 w-4 text-emerald-600" />
                                  <span className="text-xl font-bold text-emerald-600">{receipt.amount_paid.toLocaleString('en-IN')}</span>
                                </div>
                              </div>
                              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                                <p className="text-xs font-semibold text-slate-600 mb-1">Payment Date</p>
                                <p className="text-sm font-bold text-slate-900">{formatDateShort(receipt.payment_date)}</p>
                              </div>
                              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                                <p className="text-xs font-semibold text-slate-600 mb-1">Payment Mode</p>
                                <p className="text-sm font-bold text-slate-900 uppercase">{receipt.payment_method}</p>
                              </div>
                            </div>

                            {expandedReceipt === receipt._id && (
                              <div className="border-t border-slate-200 pt-4 mt-4">
                                {/* Fee breakdown from the linked student_fee */}
                                {sfFee && sfFee.fee_snapshot && sfFee.fee_snapshot.length > 0 && (
                                  <>
                                    <h4 className="font-semibold text-slate-900 mb-3">Fee Breakdown</h4>
                                    <div className="space-y-2 mb-4">
                                      {sfFee.fee_snapshot.map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-50">
                                          <div>
                                            <p className="font-medium text-slate-900 text-sm">{item.name}</p>
                                            <p className="text-xs text-slate-600 capitalize">{item.frequency?.replace('_', ' ')}</p>
                                          </div>
                                          <div className="flex items-baseline gap-1">
                                            <IndianRupee className="h-3.5 w-3.5 text-slate-700" />
                                            <span className="font-bold text-slate-900">{item.amount.toLocaleString('en-IN')}</span>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </>
                                )}
                                {receipt.transaction_id && (
                                  <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 mb-4">
                                    <p className="text-xs text-slate-600">Transaction ID</p>
                                    <p className="text-sm font-mono font-semibold text-slate-900">{receipt.transaction_id}</p>
                                  </div>
                                )}
                                {receipt.remarks && (
                                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 mb-4">
                                    <p className="text-xs text-slate-600">Remarks</p>
                                    <p className="text-sm text-slate-900">{receipt.remarks}</p>
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="flex flex-col sm:flex-row gap-2">
                              <Button variant="outline" size="sm" className="flex-1 border-slate-300 hover:bg-orange-500 bg-white font-semibold">
                                <Download className="h-4 w-4 mr-2" />
                                Download Receipt
                              </Button>
                              <Button variant="outline" size="sm" className="flex-1 border-slate-300 hover:bg-slate-500 bg-white font-semibold">
                                <Printer className="h-4 w-4 mr-2" />
                                Print Receipt
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                      <Receipt className="h-10 w-10 text-slate-400" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">No Receipts Yet</h3>
                    <p className="text-slate-600">Payment receipts will appear here once payments are made.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Fee Structure Tab ── */}
          <TabsContent value="structure" className="space-y-4">
            <Card className="border-slate-200 shadow-md bg-white">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 border-b border-slate-200">
                <CardTitle className="text-xl font-bold text-slate-900">Annual Fee Structure</CardTitle>
                <CardDescription className="text-slate-600">
                  {feeStructure
                    ? `Academic Year ${feeStructure.academic_year || user?.academicYear} • ${user?.className || ''}`
                    : `${user?.className || ''} ${user?.academicYear || ''}`}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {loading ? (
                  <LoadingSkeleton />
                ) : feeStructure ? (
                  <div className="space-y-3">
                    {feeStructure.fee_heads.map((head, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 rounded-lg bg-slate-50 border border-slate-200 hover:shadow-sm transition-shadow"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                            <FileText className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <span className="font-semibold text-slate-900">{head.name}</span>
                            <p className="text-xs text-slate-500 capitalize mt-0.5">
                              {head.frequency.replace('_', ' ')}
                              {head.mandatory ? ' • Mandatory' : ' • Optional'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-baseline gap-1">
                          <IndianRupee className="h-4 w-4 text-slate-700" />
                          <span className="text-lg font-bold text-slate-900">{head.amount.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    ))}

                    {feeStructure.total_annual_amount != null && (
                      <div className="flex items-center justify-between p-6 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg mt-6">
                        <span className="text-lg font-bold">Total Annual Fee</span>
                        <div className="flex items-baseline gap-1">
                          <IndianRupee className="h-6 w-6" />
                          <span className="text-3xl font-bold">{feeStructure.total_annual_amount.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                      <FileText className="h-10 w-10 text-slate-400" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">No Fee Structure Found</h3>
                    <p className="text-slate-600">No active fee structure is configured for your class and academic year.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── History Tab ── */}
          <TabsContent value="history" className="space-y-4">
            <Card className="border-slate-200 shadow-md bg-white">
              <CardHeader className="bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-200">
                <CardTitle className="text-xl font-bold text-slate-900">Complete Payment History</CardTitle>
                <CardDescription className="text-slate-600">All fee records across terms and academic years</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {loading ? (
                  <LoadingSkeleton />
                ) : filtered.length > 0 ? (
                  <div className="space-y-3">
                    {[...filtered]
                      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                      .map((fee) => (
                        <div
                          key={fee._id}
                          className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:shadow-sm transition-all bg-white"
                        >
                          <div className="flex items-center gap-4 flex-1">
                            <div
                              className={cn(
                                'h-10 w-10 rounded-lg flex items-center justify-center shadow-sm',
                                fee.status === 'paid'
                                  ? 'bg-emerald-100'
                                  : fee.status === 'overdue'
                                  ? 'bg-rose-100'
                                  : 'bg-blue-100'
                              )}
                            >
                              <Receipt
                                className={cn(
                                  'h-5 w-5',
                                  fee.status === 'paid'
                                    ? 'text-emerald-600'
                                    : fee.status === 'overdue'
                                    ? 'text-rose-600'
                                    : 'text-blue-600'
                                )}
                              />
                            </div>
                            <div className="flex-1">
                              <div className="font-semibold text-slate-900">{getTermName(fee)}</div>
                              <p className="text-xs text-slate-600 mt-1">
                                {fee.academic_year}
                                {user?.className && ` • ${user.className}`}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="flex items-baseline gap-1">
                                <IndianRupee className="h-4 w-4 text-slate-700" />
                                <span className="font-bold text-slate-900">{fee.total_amount.toLocaleString('en-IN')}</span>
                              </div>
                              <p className="text-xs text-slate-600">
                                Due: {formatDateShort(getTermDueDate(fee))}
                              </p>
                            </div>
                            <StatusBadge status={fee.status} />
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                      <Receipt className="h-10 w-10 text-slate-400" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">No Fee Records</h3>
                    <p className="text-slate-600">No fee records found for the selected filters.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}






































































// 'use client'

// import { useState } from 'react'
// import Link from 'next/link'
// import { mockFeePayments, mockFeeStructure } from '@/lib/mock-data'
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
// import { Progress } from '@/components/ui/progress'
// import { 
//   Download, 
//   AlertCircle, 
//   CheckCircle2, 
//   Clock, 
//   CreditCard,
//   Calendar,
//   FileText,
//   Receipt,
//   ArrowLeft,
//   Wallet,
//   TrendingUp,
//   ChevronDown,
//   ChevronUp,
//   Printer,
//   IndianRupee,
//   Building2,
//   User
// } from 'lucide-react'
// import { cn } from '@/lib/utils'

// export default function FeesPage() {
//   const [expandedReceipt, setExpandedReceipt] = useState<string | null>(null)
//   const [selectedYear, setSelectedYear] = useState<string>('all')

//   const academicYears = Array.from(new Set(mockFeePayments.map(p => p.academicYear))).sort().reverse()
  
//   const filteredPayments = selectedYear === 'all' 
//     ? mockFeePayments 
//     : mockFeePayments.filter(p => p.academicYear === selectedYear)

//   const totalPaid = filteredPayments.reduce((acc, payment) => 
//     payment.status === 'paid' || payment.status === 'partial' ? acc + payment.paidAmount : acc, 0
//   )
//   const totalDue = filteredPayments.reduce((acc, payment) => 
//     payment.status === 'pending' || payment.status === 'overdue' || payment.status === 'partial' ? acc + payment.dueAmount : acc, 0
//   )
//   const totalFees = selectedYear === '2023-2024' ? mockFeeStructure.totalAnnualFee : totalPaid + totalDue
//   const paidPercentage = totalFees > 0 ? (totalPaid / totalFees) * 100 : 0

//   const pendingPayments = filteredPayments.filter(p => p.status === 'pending' || p.status === 'overdue')
//   const overduePayments = filteredPayments.filter(p => p.status === 'overdue')
//   const paidPayments = filteredPayments.filter(p => p.status === 'paid')
//   const partialPayments = filteredPayments.filter(p => p.status === 'partial')

//   const getStatusBadge = (status: string) => {
//     switch (status) {
//       case 'paid':
//         return <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">Paid</Badge>
//       case 'pending':
//         return <Badge className="bg-blue-50 text-blue-700 border border-blue-200 font-semibold">Pending</Badge>
//       case 'overdue':
//         return <Badge className="bg-rose-50 text-rose-700 border border-rose-200 font-semibold">Overdue</Badge>
//       case 'partial':
//         return <Badge className="bg-amber-50 text-amber-700 border border-amber-200 font-semibold">Partial</Badge>
//       default:
//         return null
//     }
//   }

//   const downloadReceipt = (payment: any) => {
//     alert(`Downloading receipt ${payment.receiptNumber}`)
//   }

//   const printReceipt = (payment: any) => {
//     alert(`Printing receipt ${payment.receiptNumber}`)
//   } 

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
//       <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
//         {/* Back Button */}
//         <div className="mb-6">
//           <Button asChild variant="ghost" size="sm" className="text-slate-600 hover:text-slate-900 hover:bg-orange-400">
//             <Link href="/dashboard" className="flex items-center gap-2">
//               <ArrowLeft className="h-4 w-4" />
//               Back to Dashboard
//             </Link>
//           </Button>
//         </div>

//         {/* Header Section */}
//         <div className="mb-8">
//           <div className="flex items-start justify-between mb-6">
//             <div>
//               <div className="flex items-center gap-3 mb-2">
//                 <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg">
//                   <Building2 className="h-6 w-6 text-white" />
//                 </div>
//                 <div>
//                   <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">Fee Management</h1>
//                   <p className="text-slate-600 mt-1">Complete financial overview and payment history</p>
//                 </div>
//               </div>
//             </div>
//           </div>
          
//           {/* Year Filter */}
//           <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
//             <div className="flex flex-wrap items-center gap-3">
//               <span className="text-sm font-semibold text-slate-700 flex items-center gap-2">
//                 <Calendar className="h-4 w-4" />
//                 Academic Year:
//               </span>
//               <div className="flex flex-wrap gap-2">
//                 <Button
//                   onClick={() => setSelectedYear('all')}
//                   variant={selectedYear === 'all' ? 'default' : 'outline'}
//                   size="sm"
//                   className={cn(
//                     'rounded-lg font-medium transition-all',
//                     selectedYear === 'all'
//                       ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md hover:shadow-lg'
//                       : 'border-slate-300 text-slate-700 hover:bg-slate-50 bg-white'
//                   )}
//                 >
//                   All Years
//                 </Button>
//                 {academicYears.map((year) => {
//                   const yearPayments = mockFeePayments.filter(p => p.academicYear === year)
//                   const yearClass = yearPayments[0]?.class || ''
//                   return (
//                     <Button
//                       key={year}
//                       onClick={() => setSelectedYear(year)}
//                       variant={selectedYear === year ? 'default' : 'outline'}
//                       size="sm"
//                       className={cn(
//                         'rounded-lg font-medium transition-all',
//                         selectedYear === year
//                           ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md hover:shadow-lg'
//                           // : 'border-slate-300 text-slate-700 hover:bg-slate-50 bg-white'
//                           : 'border-slate-300 text-slate-700 hover:bg-orange-400 hover:text-black bg-white'
//                       )}
//                     >
//                       {year} {yearClass && <span className="ml-1 text-xs opacity-80">• {yearClass}</span>}
//                     </Button>
//                   )
//                 })}
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Summary Cards */}
//         <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
//           <Card className="border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow">
//             <CardHeader className="pb-3">
//               <div className="flex items-center justify-between">
//                 <CardTitle className="text-sm font-medium text-slate-600">Total Fee Amount</CardTitle>
//                 <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
//                   <Wallet className="h-5 w-5 text-slate-700" />
//                 </div>
//               </div>
//             </CardHeader>
//             <CardContent>
//               <div className="flex items-baseline gap-1">
//                 <IndianRupee className="h-6 w-6 text-slate-900 mt-1" />
//                 <span className="text-3xl font-bold text-slate-900">{totalFees.toLocaleString()}</span>
//               </div>
//               <p className="text-xs text-slate-500 mt-2">Academic year fees</p>
//             </CardContent>
//           </Card>

//           <Card className="border-emerald-200 bg-gradient-to-br from-white to-emerald-50/30 shadow-sm hover:shadow-md transition-shadow">
//             <CardHeader className="pb-3">
//               <div className="flex items-center justify-between">
//                 <CardTitle className="text-sm font-medium text-slate-600">Amount Paid</CardTitle>
//                 <div className="h-10 w-10 rounded-lg bg-emerald-100 flex items-center justify-center">
//                   <CheckCircle2 className="h-5 w-5 text-emerald-600" />
//                 </div>
//               </div>
//             </CardHeader>
//             <CardContent>
//               <div className="flex items-baseline gap-1">
//                 <IndianRupee className="h-6 w-6 text-emerald-600 mt-1" />
//                 <span className="text-3xl font-bold text-emerald-600">{totalPaid.toLocaleString()}</span>
//               </div>
//               <p className="text-xs text-slate-500 mt-2">{paidPayments.length} successful payments</p>
//             </CardContent>
//           </Card>

//           <Card className="border-rose-200 bg-gradient-to-br from-white to-rose-50/30 shadow-sm hover:shadow-md transition-shadow">
//             <CardHeader className="pb-3">
//               <div className="flex items-center justify-between">
//                 <CardTitle className="text-sm font-medium text-slate-600">Amount Due</CardTitle>
//                 <div className="h-10 w-10 rounded-lg bg-rose-100 flex items-center justify-center">
//                   <AlertCircle className="h-5 w-5 text-rose-600" />
//                 </div>
//               </div>
//             </CardHeader>
//             <CardContent>
//               <div className="flex items-baseline gap-1">
//                 <IndianRupee className="h-6 w-6 text-rose-600 mt-1" />
//                 <span className="text-3xl font-bold text-rose-600">{totalDue.toLocaleString()}</span>
//               </div>
//               <p className="text-xs text-slate-500 mt-2">{pendingPayments.length} pending payments</p>
//             </CardContent>
//           </Card>

//           <Card className="border-blue-200 bg-gradient-to-br from-white to-blue-50/30 shadow-sm hover:shadow-md transition-shadow">
//             <CardHeader className="pb-3">
//               <div className="flex items-center justify-between">
//                 <CardTitle className="text-sm font-medium text-slate-600">Payment Progress</CardTitle>
//                 <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
//                   <TrendingUp className="h-5 w-5 text-blue-600" />
//                 </div>
//               </div>
//             </CardHeader>
//             <CardContent>
//               <div className="text-3xl font-bold text-blue-600">{Math.round(paidPercentage)}%</div>
//               <Progress value={paidPercentage} className="mt-3 h-2 bg-slate-200" />
//               <p className="text-xs text-slate-500 mt-2">of total fees paid</p>
//             </CardContent>
//           </Card>
//         </div>

//         {/* Overdue Alert */}
//         {overduePayments.length > 0 && (
//           <div className="mb-8 rounded-xl border-2 border-rose-200 bg-gradient-to-r from-rose-50 to-orange-50 p-6 shadow-md">
//             <div className="flex items-start gap-4">
//               <div className="h-12 w-12 rounded-xl bg-rose-100 flex items-center justify-center flex-shrink-0 shadow-sm">
//                 <AlertCircle className="h-6 w-6 text-rose-600" />
//               </div>
//               <div className="flex-1">
//                 <h3 className="font-bold text-rose-900 text-lg mb-2">⚠️ Attention: Overdue Payments</h3>
//                 <p className="text-sm text-rose-800 mb-4">
//                   You have {overduePayments.length} overdue payment{overduePayments.length > 1 ? 's' : ''}. Please settle immediately to avoid additional late fees and ensure continuous access to all school services.
//                 </p>
//                 <div className="flex flex-wrap gap-2">
//                   {overduePayments.map(payment => (
//                     <div key={payment.id} className="bg-white border border-rose-200 rounded-lg px-4 py-2 shadow-sm">
//                       <p className="text-xs font-semibold text-slate-700">{payment.term}</p>
//                       <p className="text-sm font-bold text-rose-700">₹{payment.dueAmount.toLocaleString()}</p>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Tabs */}
//         <Tabs defaultValue="pending" className="space-y-6">
//           <TabsList className="grid w-full grid-cols-4 lg:w-auto bg-white border border-slate-200 p-1">
//             <TabsTrigger value="pending" className="gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-500 data-[state=active]:text-white">
//               <Clock className="h-4 w-4" />
//               <span className="hidden sm:inline">Pending</span>
//               {pendingPayments.length > 0 && (
//                 <Badge variant="secondary" className="ml-1 bg-rose-100 text-rose-700 hover:bg-rose-100">{pendingPayments.length}</Badge>
//               )}
//             </TabsTrigger>
//             <TabsTrigger value="paid" className="gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-500 data-[state=active]:text-white">
//               <CheckCircle2 className="h-4 w-4" />
//               <span className="hidden sm:inline">Paid</span>
//             </TabsTrigger>
//             <TabsTrigger value="structure" className="gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-500 data-[state=active]:text-white">
//               <FileText className="h-4 w-4" />
//               <span className="hidden sm:inline">Structure</span>
//             </TabsTrigger>
//             <TabsTrigger value="history" className="gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-500 data-[state=active]:text-white">
//               <Receipt className="h-4 w-4" />
//               <span className="hidden sm:inline">History</span>
//             </TabsTrigger>
//           </TabsList>

//           {/* Pending Payments */}
//           <TabsContent value="pending" className="space-y-4">
//             <Card className="border-slate-200 shadow-md bg-white">
//               <CardHeader className="bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-200">
//                 <CardTitle className="text-xl font-bold text-slate-900">Pending & Overdue Payments</CardTitle>
//                 <CardDescription className="text-slate-600">Review and complete your outstanding payments</CardDescription>
//               </CardHeader>
//               <CardContent className="pt-6">
//                 <div className="space-y-4">
//                   {pendingPayments.length > 0 ? (
//                     pendingPayments.map((payment) => (
//                       <div key={payment.id} className={cn(
//                         "rounded-xl border-2 p-6 transition-all shadow-sm hover:shadow-md",
//                         payment.status === 'overdue' 
//                           ? "border-rose-300 bg-gradient-to-br from-rose-50 to-orange-50" 
//                           : payment.status === 'partial'
//                           ? "border-amber-300 bg-gradient-to-br from-amber-50 to-yellow-50"
//                           : "border-slate-200 bg-white"
//                       )}>
//                         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
//                           <div className="flex items-center gap-4">
//                             <div className={cn(
//                               "h-14 w-14 rounded-xl flex items-center justify-center shadow-sm",
//                               payment.status === 'overdue' ? 'bg-rose-100' : payment.status === 'partial' ? 'bg-amber-100' : 'bg-blue-100'
//                             )}>
//                               <FileText className={cn(
//                                 "h-7 w-7",
//                                 payment.status === 'overdue' ? 'text-rose-600' : payment.status === 'partial' ? 'text-amber-600' : 'text-blue-600'
//                               )} />
//                             </div>
//                             <div>
//                               <div className="font-bold text-lg text-slate-900">{payment.term}</div>
//                               <p className="text-sm text-slate-600 mt-1">
//                                 {payment.academicYear} {payment.class && `• ${payment.class}`}
//                               </p>
//                             </div>
//                           </div>
//                           {getStatusBadge(payment.status)}
//                         </div>

//                         <div className="grid sm:grid-cols-3 gap-4 mb-6">
//                           <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-sm">
//                             <p className="text-xs font-semibold text-slate-600 mb-2">Total Amount</p>
//                             <div className="flex items-baseline gap-1">
//                               <IndianRupee className="h-5 w-5 text-slate-700" />
//                               <span className="text-2xl font-bold text-slate-900">{payment.totalAmount.toLocaleString()}</span>
//                             </div>
//                           </div>
//                           {payment.paidAmount > 0 && (
//                             <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 shadow-sm">
//                               <p className="text-xs font-semibold text-emerald-700 mb-2">Amount Paid</p>
//                               <div className="flex items-baseline gap-1">
//                                 <IndianRupee className="h-5 w-5 text-emerald-600" />
//                                 <span className="text-2xl font-bold text-emerald-600">{payment.paidAmount.toLocaleString()}</span>
//                               </div>
//                             </div>
//                           )}
//                           <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 shadow-sm">
//                             <p className="text-xs font-semibold text-rose-700 mb-2">Balance Due</p>
//                             <div className="flex items-baseline gap-1">
//                               <IndianRupee className="h-5 w-5 text-rose-600" />
//                               <span className="text-2xl font-bold text-rose-600">{payment.dueAmount.toLocaleString()}</span>
//                             </div>
//                           </div>
//                         </div>

//                         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-white border border-slate-200 mb-4">
//                           <div className="flex items-center gap-3">
//                             <Calendar className="h-5 w-5 text-slate-500" />
//                             <div>
//                               <p className="text-sm font-semibold text-slate-700">Payment Due Date</p>
//                               <p className="text-sm text-slate-600">{new Date(payment.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
//                             </div>
//                           </div>
//                           {payment.lateFee && payment.lateFee > 0 && (
//                             <Badge className="bg-rose-100 text-rose-700 border border-rose-200 font-semibold">
//                               +₹{payment.lateFee} Late Fee
//                             </Badge>
//                           )}
//                         </div>

//                         {payment.remarks && (
//                           <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 mb-4">
//                             <p className="text-sm text-slate-700">
//                               <span className="font-semibold">Important Note:</span> {payment.remarks}
//                             </p>
//                           </div>
//                         )}

//                         <div className="flex flex-col sm:flex-row gap-3">
//                           <Button className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-semibold shadow-md hover:shadow-lg transition-all">
//                             <CreditCard className="h-4 w-4 mr-2" />
//                             Pay Now
//                           </Button>
//                           <Button variant="outline" className="border-2 border-blue-200 text-blue-700 hover:bg-blue-50 bg-white font-semibold">
//                             View Details
//                           </Button>
//                         </div>
//                       </div>
//                     ))
//                   ) : (
//                     <div className="text-center py-16">
//                       <div className="h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4 shadow-sm">
//                         <CheckCircle2 className="h-10 w-10 text-emerald-600" />
//                       </div>
//                       <h3 className="text-xl font-bold text-slate-900 mb-2">All Payments Complete!</h3>
//                       <p className="text-slate-600">You have no pending payments at the moment.</p>
//                     </div>
//                   )}
//                 </div>
//               </CardContent>
//             </Card>
//           </TabsContent>

//           {/* Paid Receipts */}
//           <TabsContent value="paid" className="space-y-4">
//             <Card className="border-slate-200 shadow-md bg-white">
//               <CardHeader className="bg-gradient-to-r from-emerald-50 to-green-50 border-b border-slate-200">
//                 <CardTitle className="text-xl font-bold text-slate-900">Payment Receipts</CardTitle>
//                 <CardDescription className="text-slate-600">Download or print your payment receipts</CardDescription>
//               </CardHeader>
//               <CardContent className="pt-6">
//                 <div className="space-y-3">
//                   {paidPayments.map((payment) => (
//                     <Card key={payment.id} className="border-slate-200 hover:shadow-md transition-all bg-white">
//                       <CardContent className="pt-6">
//                         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
//                           <div className="flex items-center gap-4">
//                             <div className="h-12 w-12 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0 shadow-sm">
//                               <Receipt className="h-6 w-6 text-emerald-600" />
//                             </div>
//                             <div>
//                               <div className="font-bold text-slate-900">{payment.term}</div>
//                               <p className="text-sm text-slate-600">
//                                 {payment.academicYear} {payment.class && `• ${payment.class}`}
//                               </p>
//                               <p className="text-xs text-slate-500 mt-1">Receipt: {payment.receiptNumber}</p>
//                             </div>
//                           </div>
//                           <div className="flex items-center gap-2">
//                             {getStatusBadge(payment.status)}
//                             <Button 
//                               size="icon" 
//                               variant="ghost"
//                               onClick={() => setExpandedReceipt(expandedReceipt === payment.id ? null : payment.id)}
//                               className="hover:bg-slate-100"
//                             >
//                               {expandedReceipt === payment.id ? (
//                                 <ChevronUp className="h-5 w-5" />
//                               ) : (
//                                 <ChevronDown className="h-5 w-5" />
//                               )}
//                             </Button>
//                           </div>
//                         </div>

//                         <div className="grid sm:grid-cols-3 gap-4 mb-4">
//                           <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
//                             <p className="text-xs font-semibold text-slate-600 mb-1">Amount Paid</p>
//                             <div className="flex items-baseline gap-1">
//                               <IndianRupee className="h-4 w-4 text-emerald-600" />
//                               <span className="text-xl font-bold text-emerald-600">{payment.paidAmount.toLocaleString()}</span>
//                             </div>
//                           </div>
//                           <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
//                             <p className="text-xs font-semibold text-slate-600 mb-1">Payment Date</p>
//                             <p className="text-sm font-bold text-slate-900">{payment.paidDate ? new Date(payment.paidDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}</p>
//                           </div>
//                           <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
//                             <p className="text-xs font-semibold text-slate-600 mb-1">Payment Mode</p>
//                             <p className="text-sm font-bold text-slate-900 capitalize">{payment.paymentMethod || 'N/A'}</p>
//                           </div>
//                         </div>

//                         {expandedReceipt === payment.id && (
//                           <div className="border-t border-slate-200 pt-4 mt-4">
//                             <h4 className="font-semibold text-slate-900 mb-3">Fee Breakdown</h4>
//                             <div className="space-y-2 mb-4">
//                               {payment.items.map((item) => (
//                                 <div key={item.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-50">
//                                   <div>
//                                     <p className="font-medium text-slate-900 text-sm">{item.category}</p>
//                                     <p className="text-xs text-slate-600">{item.description}</p>
//                                   </div>
//                                   <span className="font-bold text-slate-900">₹{item.amount.toLocaleString()}</span>
//                                 </div>
//                               ))}
//                             </div>
//                             {payment.transactionId && (
//                               <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 mb-4">
//                                 <p className="text-xs text-slate-600">Transaction ID</p>
//                                 <p className="text-sm font-mono font-semibold text-slate-900">{payment.transactionId}</p>
//                               </div>
//                             )}
//                           </div>
//                         )}

//                         <div className="flex flex-col sm:flex-row gap-2">
//                           <Button 
//                             variant="outline" 
//                             size="sm"
//                             onClick={() => downloadReceipt(payment)}
//                             className="flex-1 border-slate-300 hover:bg-slate-50 bg-white font-semibold"
//                           >
//                             <Download className="h-4 w-4 mr-2" />
//                             Download Receipt
//                           </Button>
//                           <Button 
//                             variant="outline"
//                             size="sm"
//                             onClick={() => printReceipt(payment)}
//                             className="flex-1 border-slate-300 hover:bg-slate-50 bg-white font-semibold"
//                           >
//                             <Printer className="h-4 w-4 mr-2" />
//                             Print Receipt
//                           </Button>
//                         </div>
//                       </CardContent>
//                     </Card>
//                   ))}
//                 </div>
//               </CardContent>
//             </Card>
//           </TabsContent>

//           {/* Fee Structure */}
//           <TabsContent value="structure" className="space-y-4">
//             <Card className="border-slate-200 shadow-md bg-white">
//               <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 border-b border-slate-200">
//                 <CardTitle className="text-xl font-bold text-slate-900">Annual Fee Structure</CardTitle>
//                 <CardDescription className="text-slate-600">Academic Year 2023-2024 • Grade 10</CardDescription>
//               </CardHeader>
//               <CardContent className="pt-6">
//                 <div className="space-y-3">
//                   {[
//                     { label: 'Tuition Fee', amount: mockFeeStructure.tuitionFee, icon: '📚' },
//                     { label: 'Admission Fee', amount: mockFeeStructure.admissionFee, icon: '📝' },
//                     { label: 'Examination Fee', amount: mockFeeStructure.examFee, icon: '📄' },
//                     { label: 'Library Fee', amount: mockFeeStructure.libraryFee, icon: '📖' },
//                     { label: 'Sports Fee', amount: mockFeeStructure.sportsFee, icon: '⚽' },
//                     { label: 'Laboratory Fee', amount: mockFeeStructure.labFee, icon: '🔬' },
//                     { label: 'Transport Fee', amount: mockFeeStructure.transportFee, icon: '🚌' },
//                     { label: 'Other Fees', amount: mockFeeStructure.otherFees, icon: '💼' },
//                   ].map((fee, index) => (
//                     <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-slate-50 border border-slate-200 hover:shadow-sm transition-shadow">
//                       <div className="flex items-center gap-3">
//                         <span className="text-2xl">{fee.icon}</span>
//                         <span className="font-semibold text-slate-900">{fee.label}</span>
//                       </div>
//                       <div className="flex items-baseline gap-1">
//                         <IndianRupee className="h-4 w-4 text-slate-700" />
//                         <span className="text-lg font-bold text-slate-900">{fee.amount.toLocaleString()}</span>
//                       </div>
//                     </div>
//                   ))}
                  
//                   <div className="flex items-center justify-between p-6 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg mt-6">
//                     <span className="text-lg font-bold">Total Annual Fee</span>
//                     <div className="flex items-baseline gap-1">
//                       <IndianRupee className="h-6 w-6" />
//                       <span className="text-3xl font-bold">{mockFeeStructure.totalAnnualFee.toLocaleString()}</span>
//                     </div>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           </TabsContent>

//           {/* Payment History */}
//           <TabsContent value="history" className="space-y-4">
//             <Card className="border-slate-200 shadow-md bg-white">
//               <CardHeader className="bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-200">
//                 <CardTitle className="text-xl font-bold text-slate-900">Complete Payment History</CardTitle>
//                 <CardDescription className="text-slate-600">All transactions from Grade 6 to present</CardDescription>
//               </CardHeader>
//               <CardContent className="pt-6">
//                 <div className="space-y-3">
//                   {filteredPayments.sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()).map((payment) => (
//                     <div key={payment.id} className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:shadow-sm transition-all bg-white">
//                       <div className="flex items-center gap-4 flex-1">
//                         <div className={cn(
//                           "h-10 w-10 rounded-lg flex items-center justify-center shadow-sm",
//                           payment.status === 'paid' ? 'bg-emerald-100' : payment.status === 'overdue' ? 'bg-rose-100' : 'bg-blue-100'
//                         )}>
//                           <Receipt className={cn(
//                             "h-5 w-5",
//                             payment.status === 'paid' ? 'text-emerald-600' : payment.status === 'overdue' ? 'text-rose-600' : 'text-blue-600'
//                           )} />
//                         </div>
//                         <div className="flex-1">
//                           <div className="font-semibold text-slate-900">{payment.term}</div>
//                           <p className="text-xs text-slate-600 mt-1">
//                             {payment.academicYear} {payment.class && `• ${payment.class}`}
//                           </p>
//                         </div>
//                       </div>
//                       <div className="flex items-center gap-4">
//                         <div className="text-right">
//                           <div className="flex items-baseline gap-1">
//                             <IndianRupee className="h-4 w-4 text-slate-700" />
//                             <span className="font-bold text-slate-900">{payment.totalAmount.toLocaleString()}</span>
//                           </div>
//                           <p className="text-xs text-slate-600">{payment.paidDate ? new Date(payment.paidDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Pending'}</p>
//                         </div>
//                         {getStatusBadge(payment.status)}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </CardContent>
//             </Card>
//           </TabsContent>
//         </Tabs>
//       </div>
//     </div>
//   )
// }
