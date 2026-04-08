import React from "react"
import DashboardLayout from '../dashboard/layout'

export default function ClassesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardLayout>{children}</DashboardLayout>
}
