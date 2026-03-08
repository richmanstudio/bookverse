import React from 'react'
import { AppSidebar } from './AppSidebar'
import { MobileTabBar } from './MobileTabBar'

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <div className="hidden md:block">
        <AppSidebar />
      </div>
      <main className="md:ml-64 pb-20 md:pb-0 min-h-screen">
        {children}
      </main>
      <div className="md:hidden">
        <MobileTabBar />
      </div>
    </div>
  )
}
