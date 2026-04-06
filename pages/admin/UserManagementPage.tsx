import React, { useEffect, useState } from 'react'
import { Ban, Building, CheckCircle, ChevronDown, Edit3, Lock, RefreshCw, Search } from 'lucide-react'
import { useAuth } from '../../AuthContext'
import { useI18n } from '../../I18nContext'
import { Badge, Button, Card, Modal } from '../../components/UI'
import { adminService } from '../../services/admin'
import { User } from '../../types'
import { SortHeader } from './components/SortHeader'
import { TablePagination } from './components/TablePagination'

export const UserManagementPage: React.FC = () => {
  const { toggleUserStatus } = useAuth()
  const { t } = useI18n()
  const adminText = t.admin
  const getUserRoleLabel = (role: string) => role === 'admin' ? adminText.platform_admin : t.common.user

  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sortBy, setSortBy] = useState('created_at')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [editRole, setEditRole] = useState<'admin' | 'user'>('user')
  const [editStatus, setEditStatus] = useState<'active' | 'suspended'>('active')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const fetchUsers = async () => {
    setLoading(true)
    const res = await adminService.getUsers({
      page,
      limit: 10,
      search: searchTerm,
      sortBy,
      sortOrder,
      status: statusFilter || undefined,
      role: roleFilter || undefined,
    })
    if (res.success && res.data) {
      setUsers(res.data.items)
      setTotalPages(res.data.totalPages)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchUsers()
  }, [page, sortBy, sortOrder, statusFilter, roleFilter])

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1)
      fetchUsers()
    }, 500)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('asc')
    }
  }

  const handleEditClick = (user: User) => {
    setEditingUser(user)
    setEditRole(user.role)
    setEditStatus(user.status)
    setNewPassword('')
    setConfirmPassword('')
  }

  const handleSaveUser = async () => {
    if (!editingUser) return
    if (newPassword && newPassword !== confirmPassword) {
      alert(adminText.passwords_do_not_match)
      return
    }
    setIsSaving(true)
    try {
      const payload: Record<string, string> = {
        role: editRole,
        status: editStatus,
      }
      if (newPassword) {
        payload.password = newPassword
      }
      await adminService.updateUser(editingUser.id, payload)
      setEditingUser(null)
      fetchUsers()
    } catch (e) {
      console.error(e)
      alert(adminText.user_update_failed)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{adminText.user_management}</h1>
        <Button size="sm" variant="outline" onClick={fetchUsers} isLoading={loading}>
          <RefreshCw size={16} />
        </Button>
      </div>

      <Modal
        isOpen={!!editingUser}
        onClose={() => setEditingUser(null)}
        title={adminText.edit_user}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditingUser(null)}>{t.common.cancel}</Button>
            <Button onClick={handleSaveUser} isLoading={isSaving}>{t.common.save}</Button>
          </>
        }
      >
        {editingUser && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center gap-3">
              <img src={editingUser.avatar} className="w-10 h-10 rounded-full bg-slate-200" alt="" />
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{editingUser.name}</p>
                <p className="text-xs text-slate-500">{editingUser.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{adminText.system_role}</label>
                <div className="relative">
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value as 'admin' | 'user')}
                    className="appearance-none block w-full border rounded p-2 bg-white dark:bg-slate-900 dark:border-slate-600 pr-8 focus:ring-2 focus:ring-primary-500 outline-none cursor-pointer"
                  >
                    <option value="user">{t.common.user}</option>
                    <option value="admin">{adminText.platform_admin}</option>
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t.common.status}</label>
                <div className="relative">
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as 'active' | 'suspended')}
                    className="appearance-none block w-full border rounded p-2 bg-white dark:bg-slate-900 dark:border-slate-600 pr-8 focus:ring-2 focus:ring-primary-500 outline-none cursor-pointer"
                  >
                    <option value="active">{t.common.active}</option>
                    <option value="suspended">{t.common.suspended}</option>
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
              <h4 className="text-sm font-bold mb-3 flex items-center gap-2">
                <Lock size={14} /> {adminText.change_password}
              </h4>
              <div className="space-y-3">
                <input
                  type="password"
                  placeholder={adminText.new_password_placeholder}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border rounded p-2 bg-white dark:bg-slate-900 dark:border-slate-600 text-sm"
                />
                <input
                  type="password"
                  placeholder={adminText.confirm_new_password_placeholder}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full border rounded p-2 bg-white dark:bg-slate-900 dark:border-slate-600 text-sm"
                  disabled={!newPassword}
                />
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Card>
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-64">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={adminText.search_placeholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none block px-3 py-2 pr-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm outline-none cursor-pointer"
              >
                <option value="">{adminText.all_status}</option>
                <option value="active">{t.common.active}</option>
                <option value="suspended">{t.common.suspended}</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
            </div>
            <div className="relative">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="appearance-none block px-3 py-2 pr-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm outline-none cursor-pointer"
              >
                <option value="">{adminText.all_roles}</option>
                <option value="admin">{t.common.admin}</option>
                <option value="user">{t.common.user}</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
            </div>
          </div>
        </div>
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <SortHeader label={adminText.columns.user} field="name" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                <SortHeader label={adminText.columns.role} field="role" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                <th className="px-6 py-3 font-semibold text-slate-500">{adminText.columns.org}</th>
                <SortHeader label={adminText.columns.status} field="status" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                <th className="px-6 py-3 font-semibold text-slate-500 text-right">{adminText.columns.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr><td colSpan={5} className="py-12 text-center text-slate-400">{t.common.loading}</td></tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">{adminText.no_users}</td>
                </tr>
              ) : users.map((user) => (
                <tr key={user.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={user.avatar} className="w-8 h-8 rounded-full bg-slate-200" alt="" />
                      <div>
                        <div className="font-medium text-slate-900 dark:text-white">{user.name}</div>
                        <div className="text-xs text-slate-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge color={user.role === 'admin' ? 'red' : 'blue'}>{getUserRoleLabel(user.role)}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Building size={14} className="text-slate-400" />
                      <span className="text-slate-700 dark:text-slate-300 font-medium">{user.organization?.name || adminText.not_available}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge color={user.status === 'active' ? 'green' : 'red'}>
                      {user.status === 'active' ? t.common.active : t.common.suspended}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleEditClick(user)}
                        className="p-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 hover:text-primary-600 transition-colors"
                        title={adminText.edit_user_details}
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() => toggleUserStatus(user.id)}
                        className={`p-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors ${user.status === 'active' ? 'text-red-500' : 'text-green-500'}`}
                        title={user.status === 'active' ? adminText.suspend : adminText.activate}
                      >
                        {user.status === 'active' ? <Ban size={16} /> : <CheckCircle size={16} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <TablePagination currentPage={page} totalPages={totalPages} onPageChange={setPage} isLoading={loading} pageLabel={adminText.page} ofLabel={adminText.of} />
      </Card>
    </div>
  )
}
