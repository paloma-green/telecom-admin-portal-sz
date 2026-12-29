"use client"

import { AppSidebar } from "@/components/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { HealthStatus } from "@/components/health-status"
import { ChartLegendList } from "@/components/chart-legend-list"
import { useDashboardStats } from "@/hooks/use-dashboard-stats"
import { formatCount, formatCurrency } from "@/lib/format"
import { Users, DollarSign, Ticket, Smartphone } from "lucide-react"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Bar, BarChart, Pie, PieChart, XAxis, YAxis, CartesianGrid, LabelList } from "recharts"

const planColors: ChartConfig = {
  Basic: { label: "Basic", color: "var(--chart-1)" },
  Standard: { label: "Standard", color: "var(--chart-2)" },
  Premium: { label: "Premium", color: "var(--chart-3)" },
  Unlimited: { label: "Unlimited", color: "var(--chart-4)" },
  "Family Share": { label: "Family Share", color: "var(--chart-5)" },
  "Business Starter": { label: "Business Starter", color: "var(--chart-6)" },
  "Business Pro": { label: "Business Pro", color: "var(--chart-7)" },
  Student: { label: "Student", color: "var(--chart-8)" },
}

const customersByPlanConfig: ChartConfig = {
  value: { label: "Customers" },
  ...planColors,
}

const revenueByPlanConfig: ChartConfig = {
  revenue: { label: "Revenue" },
  ...planColors,
}

const devicesByStatusConfig: ChartConfig = {
  value: { label: "Devices" },
  ASSIGNED: { label: "Assigned", color: "var(--chart-1)" },
  AVAILABLE: { label: "Available", color: "var(--chart-3)" },
  DAMAGED: { label: "Damaged", color: "var(--chart-5)" },
  LOST: { label: "Lost", color: "#e82010" },
}

const ticketsByStatusConfig: ChartConfig = {
  value: { label: "Tickets" },
  OPEN: { label: "Open", color: "var(--chart-5)" },
  IN_PROGRESS: { label: "In Progress", color: "var(--chart-1)" },
  RESOLVED: { label: "Resolved", color: "var(--chart-3)" },
  CLOSED: { label: "Closed", color: "var(--chart-4)" },
}

/** Attaches the configured label and colour so the chart and its legend use the same values. */
function withColors<T extends { name: string }>(data: T[], config: ChartConfig, fallback: string) {
  return data.map((item) => ({
    ...item,
    label: String(config[item.name]?.label ?? item.name),
    fill: config[item.name]?.color ?? fallback,
  }))
}

export default function DashboardPage() {
  const {
    stats,
    customersByPlan,
    devicesByStatus,
    ticketsByStatus,
    revenueByPlan,
    loading,
    error,
  } = useDashboardStats()

  if (loading) {
    return (
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <div className="flex h-screen items-center justify-center">
            <div className="text-muted-foreground">Loading dashboard...</div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  if (error) {
    return (
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <div className="flex h-screen items-center justify-center">
            <div className="text-red-500">{error}</div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  const planSlices = withColors(customersByPlan, customersByPlanConfig, "var(--chart-1)").sort(
    (a, b) => b.value - a.value
  )
  const planTotal = planSlices.reduce((sum, item) => sum + item.value, 0)
  const ticketSlices = withColors(ticketsByStatus, ticketsByStatusConfig, "var(--chart-4)").sort(
    (a, b) => b.value - a.value
  )
  const ticketTotal = ticketSlices.reduce((sum, item) => sum + item.value, 0)
  const revenueBars = withColors(revenueByPlan, revenueByPlanConfig, "var(--chart-1)")
  const deviceBars = withColors(devicesByStatus, devicesByStatusConfig, "var(--chart-4)")

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex flex-1 items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage>Dashboard</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <div className="ml-auto">
              <HealthStatus />
            </div>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          {/* KPI Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-body-small">Active Customers</CardTitle>
                <Users className="text-muted-foreground h-4 w-4" />
              </CardHeader>
              <CardContent>
                <div className="text-headline-2">{formatCount(stats?.active_customers)}</div>
                <p className="text-caption text-muted-foreground">Total active subscribers</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-body-small">Monthly Revenue</CardTitle>
                <DollarSign className="text-muted-foreground h-4 w-4" />
              </CardHeader>
              <CardContent>
                <div className="text-headline-2">{formatCurrency(stats?.monthly_revenue)}</div>
                <p className="text-caption text-muted-foreground">From active subscriptions</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-body-small">Open Tickets</CardTitle>
                <Ticket className="text-muted-foreground h-4 w-4" />
              </CardHeader>
              <CardContent>
                <div className="text-headline-2">{formatCount(stats?.open_tickets)}</div>
                <p className="text-caption text-muted-foreground">Requiring attention</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-body-small">Devices in Use</CardTitle>
                <Smartphone className="text-muted-foreground h-4 w-4" />
              </CardHeader>
              <CardContent>
                <div className="text-headline-2">{formatCount(stats?.devices_in_use)}</div>
                <p className="text-caption text-muted-foreground">Assigned to customers</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row 1 */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-headline-3">Customers by Plan</CardTitle>
                <CardDescription>Active customers ({formatCount(planTotal)})</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-6 sm:flex-row">
                <ChartContainer
                  config={customersByPlanConfig}
                  className="h-[220px] w-[220px] shrink-0"
                >
                  <PieChart accessibilityLayer>
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent hideLabel nameKey="name" />}
                    />
                    <Pie
                      data={planSlices}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={100}
                    />
                  </PieChart>
                </ChartContainer>
                <ChartLegendList
                  aria-label="Customers by plan"
                  className="w-full sm:flex-1"
                  items={planSlices.map((s) => ({
                    key: s.name,
                    label: s.label,
                    value: s.value,
                    color: s.fill,
                  }))}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-headline-3">Revenue by Plan</CardTitle>
                <CardDescription>Per month, from active customers</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={revenueByPlanConfig} className="h-[300px] w-full">
                  <BarChart accessibilityLayer data={revenueBars} margin={{ top: 24 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      interval={0}
                      angle={-35}
                      textAnchor="end"
                      height={70}
                      tickMargin={4}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value: number) => formatCurrency(value, { whole: true })}
                    />
                    <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                    <Bar dataKey="revenue" radius={4}>
                      <LabelList
                        dataKey="revenue"
                        position="top"
                        className="fill-foreground"
                        fontSize={11}
                        formatter={(value: number) => formatCurrency(value, { whole: true })}
                      />
                    </Bar>
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row 2 */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-headline-3">Device Status</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer config={devicesByStatusConfig} className="h-[250px] w-full">
                  <BarChart
                    accessibilityLayer
                    data={deviceBars}
                    layout="vertical"
                    margin={{ right: 48 }}
                  >
                    <CartesianGrid horizontal={false} />
                    <XAxis type="number" tickLine={false} axisLine={false} />
                    <YAxis
                      dataKey="name"
                      type="category"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={10}
                      width={85}
                    />
                    <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                    <Bar dataKey="value" radius={4}>
                      <LabelList
                        dataKey="value"
                        position="right"
                        className="fill-foreground"
                        fontSize={12}
                        formatter={(value: number) => formatCount(value)}
                      />
                    </Bar>
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-headline-3">Ticket Status</CardTitle>
                <CardDescription>All tickets ({formatCount(ticketTotal)})</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-6 sm:flex-row">
                <ChartContainer
                  config={ticketsByStatusConfig}
                  className="h-[220px] w-[220px] shrink-0"
                >
                  <PieChart accessibilityLayer>
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent hideLabel nameKey="name" />}
                    />
                    <Pie
                      data={ticketSlices}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={100}
                    />
                  </PieChart>
                </ChartContainer>
                <ChartLegendList
                  aria-label="Tickets by status"
                  className="w-full sm:flex-1"
                  items={ticketSlices.map((s) => ({
                    key: s.name,
                    label: s.label,
                    value: s.value,
                    color: s.fill,
                  }))}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
