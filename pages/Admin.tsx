import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminPermissions } from './AdminPermissions'
import { AdminRoles } from './AdminRoles'
import { AuditLogsPage } from './admin/AuditLogsPage'
import { DashboardPage } from './admin/DashboardPage'
import { OrgManagementPage } from './admin/OrgManagementPage'
import { PlanManagementPage } from './admin/PlanManagementPage'
import { SystemMonitorPage } from './admin/SystemMonitorPage'
import { UserManagementPage } from './admin/UserManagementPage'

export const Admin: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/monitor" element={<SystemMonitorPage />} />
      <Route path="/users" element={<UserManagementPage />} />
      <Route path="/organizations" element={<OrgManagementPage />} />
      <Route path="/plans" element={<PlanManagementPage />} />
      <Route path="/roles" element={<AdminRoles />} />
      <Route path="/permissions" element={<AdminPermissions />} />
      <Route path="/audit" element={<AuditLogsPage />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  )
}
