
import React, { useState, useEffect } from 'react';
import { Mail, Trash2, Shield, Edit2, Check, X, Info, AlertTriangle, Ban, CheckCircle, Clock, UserPlus, Loader2, Key, Users, ArrowRight } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { usePermissions } from '../PermissionContext';
import { useI18n } from '../I18nContext';
import { Card, Button, Badge, Modal, ConfirmDialog, Input } from '../components/UI';
import { OrgRole, RoleDefinition, Member, Invitation } from '../types';
import { orgService } from '../services/org';
import { useToast } from '../components/Toast';

export const Team: React.FC = () => {
    const { user } = useAuth();
    const { can } = usePermissions();
    const { t } = useI18n();
    const toast = useToast();
    const teamText = t.team;
    const getRoleLabel = (role: string) => {
        switch (role) {
            case 'owner':
                return t.common.owner;
            case 'admin':
                return t.common.admin;
            case 'developer':
                return t.common.developer;
            case 'viewer':
                return t.common.viewer;
            default:
                return role;
        }
    };
    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'active':
                return t.common.active;
            case 'suspended':
                return t.common.suspended;
            case 'pending':
                return t.common.pending;
            default:
                return status;
        }
    };
    
    const [activeTab, setActiveTab] = useState<'members' | 'pending'>('members');
    
    // Invite Modal State
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteRole, setInviteRole] = useState<OrgRole>('viewer');
    const [availableRoles, setAvailableRoles] = useState<RoleDefinition[]>([]);
    
    const [members, setMembers] = useState<Member[]>([]);
    const [invitations, setInvitations] = useState<Invitation[]>([]);
    const [loadingMembers, setLoadingMembers] = useState(true);
    
    const [isInviting, setIsInviting] = useState(false);
    
    const [editingMember, setEditingMember] = useState<string | null>(null);
    const [editRole, setEditRole] = useState<OrgRole>('viewer');

    const [passwordResetMember, setPasswordResetMember] = useState<Member | null>(null);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isResetting, setIsResetting] = useState(false);

    const [revokeDialog, setRevokeDialog] = useState<{ isOpen: boolean, inviteId: string | null, email: string | null }>({ isOpen: false, inviteId: null, email: null });
    const [removeMemberDialog, setRemoveMemberDialog] = useState<{ isOpen: boolean, memberId: string | null, name: string | null }>({ isOpen: false, memberId: null, name: null });
    const [statusToggleDialog, setStatusToggleDialog] = useState<{ isOpen: boolean, memberId: string | null, currentStatus: string | null }>({ isOpen: false, memberId: null, currentStatus: null });

    const canInvite = can('team.invite');
    const canManage = can('team.write');

    const fetchMembers = async () => {
        setLoadingMembers(true);
        if (!user) {
            setLoadingMembers(false);
            return;
        }
        try {
            const [membersRes, invitesRes] = await Promise.all([
                orgService.getMembers(),
                canInvite ? orgService.getInvitations() : Promise.resolve({ success: true, data: [] })
            ]);

            if (membersRes.success && membersRes.data) {
                setMembers(membersRes.data);
            }
            if (invitesRes.success && invitesRes.data) {
                setInvitations(invitesRes.data as Invitation[]);
            }
        } catch (e) {
            console.error("Failed to fetch team data:", e);
        } finally {
            setLoadingMembers(false);
        }
    }

    useEffect(() => {
        const loadRoles = async () => {
            try {
                const rolesRes = await orgService.getAvailableRoles();
                if(rolesRes.success && rolesRes.data) setAvailableRoles(rolesRes.data);
            } catch (e) {
                console.error("Failed to load roles", e);
            }
        }
        loadRoles();
        fetchMembers();
    }, []);

    if (!user) return null;

    const hasOrgContext = !!(user.currentOrgId || user.organization?.id);

    if (!hasOrgContext) {
        return (
            <div className="space-y-6 animate-fade-in">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.console.team}</h1>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-900 p-6 rounded-lg flex flex-col items-center justify-center text-center">
                    <AlertTriangle className="text-yellow-500 mb-4" size={48} />
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{teamText.no_org_title}</h3>
                    <p className="text-slate-600 dark:text-slate-400 max-w-md">
                        {teamText.no_org_desc}
                    </p>
                </div>
            </div>
        );
    }

    const handleInvite = async () => {
        if (!inviteEmail) {
            toast.error(teamText.invalid_email);
            return;
        }
        setIsInviting(true);
        try {
            const res = await orgService.inviteMember(user.id, inviteEmail, inviteRole);
            if (res.success) {
                toast.success(`${teamText.invitation_sent_to} ${inviteEmail}`);
                setIsInviteModalOpen(false);
                setInviteEmail('');
                setInviteRole('viewer');
                await fetchMembers();
                setActiveTab('pending');
            } else {
                toast.error(res.error || teamText.invitation_failed);
            }
        } catch (error) {
            toast.error(teamText.unexpected_error);
        } finally {
            setIsInviting(false);
        }
    }

    const handleRevokeInvite = async () => {
        if (!user || !revokeDialog.inviteId) return;
        await orgService.cancelInvitation(user.id, revokeDialog.inviteId);
        setRevokeDialog({ isOpen: false, inviteId: null, email: null });
        fetchMembers();
        toast.success(teamText.invitation_revoked);
    }

    const startEdit = (member: Member) => {
        setEditingMember(member.id);
        setEditRole(member.role);
    }

    const saveEdit = async (memberId: string) => {
        if (!user) return;
        await orgService.updateMemberRole(user.id, memberId, editRole);
        setEditingMember(null);
        fetchMembers();
        toast.success(teamText.role_updated);
    }
    
    const handleRemoveMember = async () => {
        if (!user || !removeMemberDialog.memberId) return;
        await orgService.removeMember(user.id, removeMemberDialog.memberId);
        setRemoveMemberDialog({ isOpen: false, memberId: null, name: null });
        fetchMembers();
        toast.success(teamText.member_removed);
    }

    const handleToggleStatus = async () => {
        if (!user || !statusToggleDialog.memberId) return;
        await orgService.toggleMemberStatus(user.id, statusToggleDialog.memberId);
        setStatusToggleDialog({ isOpen: false, memberId: null, currentStatus: null });
        fetchMembers();
        toast.success(teamText.status_updated);
    }

    const openPasswordReset = (member: Member) => {
        setPasswordResetMember(member);
        setNewPassword('');
        setConfirmPassword('');
    };

    const handlePasswordReset = async () => {
        if (!passwordResetMember || !user) return;
        if (!newPassword || newPassword !== confirmPassword) {
            toast.error(teamText.passwords_do_not_match);
            return;
        }
        setIsResetting(true);
        try {
            const res = await orgService.updateMemberPassword(user.id, passwordResetMember.id, newPassword);
            if (res.success) {
                setPasswordResetMember(null);
                toast.success(teamText.password_updated_success);
            } else {
                toast.error(res.error || teamText.password_update_failed);
            }
        } finally {
            setIsResetting(false);
        }
    };

    const getRoleBadgeColor = (role: string) => {
        switch(role) {
            case 'owner': return 'yellow';
            case 'admin': return 'blue';
            case 'developer': return 'green';
            default: return 'blue'; // fallback to standard blue-ish for viewer or custom
        }
    };

    // Mock Seat Data
    const maxSeats = 5;
    const usedSeats = members.length;
    const seatPercentage = Math.min((usedSeats / maxSeats) * 100, 100);

    return (
        <div className="space-y-6 animate-fade-in max-w-6xl mx-auto">
            {/* Dialogs */}
            <ConfirmDialog 
                isOpen={revokeDialog.isOpen}
                onClose={() => setRevokeDialog({ isOpen: false, inviteId: null, email: null })}
                onConfirm={handleRevokeInvite}
                title={teamText.revoke_invitation_title}
                message={`${teamText.revoke_invitation_message_prefix} ${revokeDialog.email}? ${teamText.revoke_invitation_message_suffix}`}
                isDestructive
                confirmText={teamText.revoke}
            />

            <ConfirmDialog 
                isOpen={removeMemberDialog.isOpen}
                onClose={() => setRemoveMemberDialog({ isOpen: false, memberId: null, name: null })}
                onConfirm={handleRemoveMember}
                title={teamText.remove_member}
                message={`${teamText.remove_member_message_prefix} ${removeMemberDialog.name} ${teamText.remove_member_message_suffix}`}
                isDestructive
                confirmText={teamText.remove_member}
            />

            <ConfirmDialog 
                isOpen={statusToggleDialog.isOpen}
                onClose={() => setStatusToggleDialog({ isOpen: false, memberId: null, currentStatus: null })}
                onConfirm={handleToggleStatus}
                title={statusToggleDialog.currentStatus === 'active' ? teamText.suspend_member_title : teamText.activate_member_title}
                message={statusToggleDialog.currentStatus === 'active' ? teamText.suspend_member_message : teamText.activate_member_message}
                confirmText={statusToggleDialog.currentStatus === 'active' ? t.admin.suspend : t.admin.activate}
            />

            <Modal
                isOpen={!!passwordResetMember}
                onClose={() => setPasswordResetMember(null)}
                title={`${teamText.reset_password}: ${passwordResetMember?.name}`}
                footer={
                    <>
                        <Button variant="outline" onClick={() => setPasswordResetMember(null)}>{t.common.cancel}</Button>
                        <Button onClick={handlePasswordReset} isLoading={isResetting}>{teamText.update_password}</Button>
                    </>
                }
            >
                <div className="space-y-4">
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-900/50 p-4 rounded-lg flex gap-3">
                        <AlertTriangle className="text-yellow-600 dark:text-yellow-400 flex-shrink-0" size={20} />
                        <p className="text-sm text-yellow-800 dark:text-yellow-200">
                            {teamText.password_reset_warning}
                        </p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">{teamText.new_password}</label>
                        <Input 
                            type="password" 
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">{teamText.confirm_password}</label>
                        <Input 
                            type="password" 
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                    </div>
                </div>
            </Modal>

            {/* Invite Modal */}
            <Modal
                isOpen={isInviteModalOpen}
                onClose={() => setIsInviteModalOpen(false)}
                title={teamText.invite_modal_title}
                footer={
                    <>
                        <Button variant="outline" onClick={() => setIsInviteModalOpen(false)}>{t.common.cancel}</Button>
                        <Button onClick={handleInvite} isLoading={isInviting}>{teamText.send_invitation}</Button>
                    </>
                }
            >
                <div className="space-y-6">
                    <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-900/50 p-4 rounded-lg flex gap-3 items-start">
                        <Info className="text-primary-600 dark:text-primary-400 shrink-0 mt-0.5" size={18} />
                        <div>
                            <p className="text-sm text-primary-900 dark:text-primary-100 font-medium">{teamText.seat_notice_title}</p>
                            <p className="text-xs text-primary-700 dark:text-primary-300 mt-1">{teamText.seat_notice_prefix} {maxSeats - usedSeats} {teamText.seat_notice_suffix}</p>
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{teamText.email_address}</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <Input 
                                type="email" 
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                placeholder={teamText.invite_placeholder}
                                className="pl-10"
                                autoFocus
                            />
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{teamText.role_assignment}</label>
                        <select 
                            value={inviteRole}
                            onChange={(e) => setInviteRole(e.target.value as OrgRole)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-900 focus:ring-2 focus:ring-primary-500 outline-none bg-white"
                        >
                            {availableRoles.map(r => (
                                <option key={r.id} value={r.id}>{r.name} - {r.description}</option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-500 mt-2">
                            {availableRoles.find(r => r.id === inviteRole)?.description || teamText.role_help_default}
                        </p>
                    </div>
                </div>
            </Modal>

            {/* Header Area */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{teamText.title}</h1>
                    <p className="text-sm text-slate-500 mt-1">{teamText.subtitle}</p>
                </div>
                {canInvite && (
                    <Button onClick={() => setIsInviteModalOpen(true)} className="shrink-0">
                        <UserPlus size={18} className="mr-2" />
                        {teamText.invite_member}
                    </Button>
                )}
            </div>

            {/* Seat Usage Metric */}
            <Card className="bg-gradient-to-r from-slate-50 to-white dark:from-slate-800/50 dark:to-slate-800 border-slate-200 dark:border-slate-700">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded-xl">
                            <Users size={24} />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{teamText.seat_usage}</h3>
                            <div className="flex items-baseline gap-2 mt-1">
                                <span className="text-2xl font-bold text-slate-900 dark:text-white">{usedSeats}</span>
                                <span className="text-slate-500">/ {maxSeats} {teamText.seats}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex-1 w-full max-w-md">
                        <div className="flex justify-between text-xs mb-1.5">
                            <span className="font-medium text-slate-700 dark:text-slate-300">{teamText.capacity}</span>
                            <span className={seatPercentage > 80 ? 'text-amber-500 font-medium' : 'text-slate-500'}>
                                {maxSeats - usedSeats} {teamText.remaining}
                            </span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div 
                                className={`h-full rounded-full transition-all duration-500 ${seatPercentage > 80 ? 'bg-amber-500' : 'bg-primary-500'}`} 
                                style={{ width: `${seatPercentage}%` }}
                            />
                        </div>
                    </div>

                    <div className="shrink-0">
                        <Button variant="outline" size="sm" onClick={() => toast.info(teamText.manage_seats_toast)}>
                            {teamText.manage_seats}
                        </Button>
                    </div>
                </div>
            </Card>

            {/* Tabs & Table Area */}
            <div className="space-y-4">
                <div className="flex border-b border-slate-200 dark:border-slate-700">
                    <button
                        onClick={() => setActiveTab('members')}
                        className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'members' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >
                        {teamText.active_members} <Badge className="ml-2 bg-slate-100 dark:bg-slate-800 text-slate-600">{members.length}</Badge>
                    </button>
                    {canInvite && (
                        <button
                            onClick={() => setActiveTab('pending')}
                            className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'pending' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                        >
                            {teamText.pending_invitations} {invitations.length > 0 && <Badge color="blue" className="ml-2">{invitations.length}</Badge>}
                        </button>
                    )}
                </div>

                <Card className="!p-0 border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto min-h-[300px]">
                        {activeTab === 'members' ? (
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                                        <th className="py-3 px-6 font-semibold text-slate-500">{teamText.member}</th>
                                        <th className="py-3 px-6 font-semibold text-slate-500">{teamText.role}</th>
                                        <th className="py-3 px-6 font-semibold text-slate-500">{teamText.last_active}</th>
                                        <th className="py-3 px-6 font-semibold text-slate-500">{teamText.status}</th>
                                        <th className="py-3 px-6 font-semibold text-slate-500 text-right">{teamText.actions}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                    {loadingMembers ? (
                                        <tr><td colSpan={5} className="py-12 text-center text-slate-400"><Loader2 className="animate-spin mx-auto mb-2" size={24}/> {teamText.loading_members}</td></tr>
                                    ) : members.map((member) => (
                                        <tr key={member.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <img src={member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=random`} alt={member.name} className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm" />
                                                    <div>
                                                        <div className="font-medium text-slate-900 dark:text-white flex items-center gap-2">
                                                            {member.name}
                                                            {member.userId === user.id && <Badge color="blue" className="px-1.5 py-0 text-[10px]">{t.common.you}</Badge>}
                                                        </div>
                                                        <div className="text-xs text-slate-500 mt-0.5">{member.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                {editingMember === member.id ? (
                                                    <select 
                                                        value={editRole}
                                                        onChange={(e) => setEditRole(e.target.value as OrgRole)}
                                                        className="px-2 py-1.5 rounded border border-primary-300 dark:border-primary-700 bg-white dark:bg-slate-900 text-xs focus:ring-2 focus:ring-primary-500 outline-none w-32"
                                                        autoFocus
                                                    >
                                                        {availableRoles.map(r => (
                                                            <option key={r.id} value={r.id}>{r.name}</option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <Badge color={getRoleBadgeColor(member.role) as any} className="capitalize px-2.5 py-1 text-xs border border-transparent dark:border-current/10">
                                                        <div className="flex items-center gap-1.5">
                                                            {member.role === 'owner' && <Shield size={12} />}
                                                            {getRoleLabel(member.role)}
                                                        </div>
                                                    </Badge>
                                                )}
                                            </td>
                                            <td className="py-4 px-6 text-slate-600 dark:text-slate-400 text-sm">
                                                <div className="flex items-center gap-1.5">
                                                    <Clock size={14} className="text-slate-400" />
                                                    {member.lastActive ? new Date(member.lastActive).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : t.common.never}
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-2 h-2 rounded-full ${member.status === 'active' ? 'bg-green-500' : member.status === 'suspended' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                                                    <span className="text-sm capitalize text-slate-700 dark:text-slate-300">{getStatusLabel(member.status)}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                {canManage && member.role !== 'owner' ? (
                                                    editingMember === member.id ? (
                                                        <div className="flex justify-end gap-2">
                                                            <button onClick={() => saveEdit(member.id)} className="p-1.5 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"><Check size={16}/></button>
                                                            <button onClick={() => setEditingMember(null)} className="p-1.5 bg-slate-100 text-slate-600 rounded hover:bg-slate-200 transition-colors"><X size={16}/></button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button onClick={() => openPasswordReset(member)} className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-md transition-colors" title={teamText.reset_password}><Key size={16} /></button>
                                                            <button onClick={() => startEdit(member)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors" title={teamText.edit_role}><Edit2 size={16} /></button>
                                                            <button onClick={() => setStatusToggleDialog({ isOpen: true, memberId: member.id, currentStatus: member.status })} className="p-2 text-slate-400 hover:text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded-md transition-colors" title={member.status === 'active' ? t.admin.suspend : t.admin.activate}>
                                                                {member.status === 'active' ? <Ban size={16} /> : <CheckCircle size={16} />}
                                                            </button>
                                                            <button onClick={() => setRemoveMemberDialog({ isOpen: true, memberId: member.id, name: member.name })} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors" title={teamText.remove_member}><Trash2 size={16} /></button>
                                                        </div>
                                                    )
                                                ) : <span className="text-xs text-slate-400 px-2">{teamText.owner_protected}</span>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                                        <th className="py-3 px-6 font-semibold text-slate-500">{teamText.email_address}</th>
                                        <th className="py-3 px-6 font-semibold text-slate-500">{teamText.assigned_role}</th>
                                        <th className="py-3 px-6 font-semibold text-slate-500">{teamText.sent_by}</th>
                                        <th className="py-3 px-6 font-semibold text-slate-500">{teamText.sent_at}</th>
                                        <th className="py-3 px-6 font-semibold text-slate-500 text-right">{teamText.actions}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                    {invitations.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-16 text-center">
                                                <div className="flex flex-col items-center justify-center text-slate-500">
                                                    <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-3">
                                                        <Mail size={24} className="text-slate-400" />
                                                    </div>
                                                    <p className="font-medium text-slate-700 dark:text-slate-300">{teamText.no_pending_invitations}</p>
                                                    <p className="text-sm mt-1 mb-4">{teamText.no_pending_desc}</p>
                                                    <Button variant="outline" size="sm" onClick={() => setIsInviteModalOpen(true)}>{teamText.invite_new_member}</Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : invitations.map(invite => (
                                        <tr key={invite.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                            <td className="py-4 px-6 font-medium text-slate-900 dark:text-white flex items-center gap-2">
                                                <Mail size={16} className="text-slate-400" />
                                                {invite.email}
                                            </td>
                                            <td className="py-4 px-6">
                                                <Badge color={getRoleBadgeColor(invite.role) as any} className="capitalize text-xs">
                                                    {getRoleLabel(invite.role)}
                                                </Badge>
                                            </td>
                                            <td className="py-4 px-6 text-slate-600 dark:text-slate-400">{invite.inviterName}</td>
                                            <td className="py-4 px-6 text-sm text-slate-500">{new Date(invite.sentAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                                            <td className="py-4 px-6 text-right">
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    onClick={() => setRevokeDialog({ isOpen: true, inviteId: invite.id, email: invite.email })}
                                                    className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                                >
                                                    <Trash2 size={14} className="mr-1.5" /> {teamText.revoke}
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
};
