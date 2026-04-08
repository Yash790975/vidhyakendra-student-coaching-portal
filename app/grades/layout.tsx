import React from "react"
import DashboardLayout from '../dashboard/layout'

export default function GradesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardLayout>{children}</DashboardLayout>
}
