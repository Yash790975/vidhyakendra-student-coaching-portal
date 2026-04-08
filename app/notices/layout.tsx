import React from "react"
import DashboardLayout from '../dashboard/layout'

export default function NoticesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardLayout>{children}</DashboardLayout>
}
