
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, ApiScope, OrgRole, RoleDefinition, ServiceResponse, ApiKey, ApiKeyWithSecret, UserOrg } from './types';
import { authService } from './services/auth';
import { keyService } from './services/keys';
import { orgService } from './services/org';
import { apiClient } from './lib/api';
import { CONFIG } from './services/config';
import { mockDb } from './services/mockDb';
import { debug } from 'console';

interface AuthContextType {
  user: User | null;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string; user?: User }>;
  adminLogin: () => Promise<boolean>;
  register: (name: string, email: string, password?: string, company?: string) => Promise<{ success: boolean; error?: string }>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateUserProfile: (data: { name: string; avatar: string }) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (current: string, newPass: string) => Promise<{ success: boolean; error?: string }>;
  deleteAccount: () => Promise<{ success: boolean; error?: string }>;
  switchOrganization: (orgId: string) => Promise<boolean>;
  toggleUserStatus: (userId: string) => Promise<void>;
  inviteMember: (email: string, role: OrgRole) => Promise<void>;
  updateMemberRole: (memberId: string, role: OrgRole) => Promise<void>;
  removeMember: (memberId: string) => Promise<void>;
  getAvailableRoles: () => Promise<RoleDefinition[]>;
  updatePlan: (planId: string) => Promise<void>;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const syncApiClient = (u: User | null, token?: string) => {
      if (token) apiClient.setToken(token);
      const orgId = u?.currentOrgId || u?.org_id;
      if (orgId) {
          apiClient.setOrganizationId(orgId);
      }
  };

  const ensureOrgContext = (u: User, existingOrgs?: UserOrg[]): User => {
      // 1. 适配后端字段名 orgs -> organizations
      // 注意：如果从后端获取的数据中明确 orgs 为空数组，我们不应该使用 existingOrgs 回退。
      // 只有在字段完全 undefined 时才回退。
      const rawOrgs = (u as any).orgs;
      let newOrgs = [];
      if (rawOrgs !== undefined) {
          newOrgs = rawOrgs;
      } else if (u.organizations !== undefined) {
          newOrgs = u.organizations;
      } else {
          newOrgs = existingOrgs || [];
      }
      
      const finalUser = { ...u, organizations: newOrgs };
      
      // Map is_platform_admin from JSON to isPlatformAdmin
      if (u.is_platform_admin !== undefined) {
          finalUser.isPlatformAdmin = u.is_platform_admin;
      }
      
      // Map full_name from JSON to fullName, and fallback to name
      if (u.full_name !== undefined) {
          finalUser.fullName = u.full_name;
          finalUser.name = u.full_name; // Sync name as well for components that still use it
      } else if (u.name) {
          finalUser.fullName = u.name;
      }

      // 2. 确定激活 ID：优先级 运行时 > 后端 last_active > 后端 org_id > 列表第一个
      const activeOrgId = u.currentOrgId || u.last_active_org_id || u.org_id;
      
      if (!activeOrgId && newOrgs.length > 0) {
          const defaultOrg = newOrgs[0];
          finalUser.currentOrgId = defaultOrg.id;
          finalUser.orgRole = defaultOrg.role || u.org_role || 'member';
      } else if (activeOrgId) {
          finalUser.currentOrgId = activeOrgId;
          const membership = newOrgs.find((o: any) => o.id === activeOrgId);
          // Prioritize explicit role from response (u.org_role/u.orgRole) over cached membership list
          // This fixes the issue where stale organization lists override the fresh role after switching
          finalUser.orgRole = u.org_role || u.orgRole || membership?.role || 'member';
      }
      
      return finalUser;
  };

  const refreshUser = async () => {
      // 即使没有当前 user 对象，只要有 token 也应该能 refresh
      const response = await authService.getCurrentUser(user?.id || 'me');
      if (response.success && response.data) {
          // 不再传入 user?.organizations，因为如果后端返回了最新的空列表，
          // 我们如果传入旧的 user?.organizations，会导致已经被删除的组织又被合并回去
          const freshUser = ensureOrgContext(response.data);
          setUser(freshUser);
          syncApiClient(freshUser);
          localStorage.setItem('vl_user_enterprise', JSON.stringify(freshUser));
      }
  };

  useEffect(() => {
    // 注册 401 拦截回调
    apiClient.setUnauthorizedCallback(() => {
        console.warn("Session expired (401). Logging out...");
        logout();
        // 可选：跳转到登录页，或者弹窗提示
        // window.location.href = '/login'; 
    });

    const initializeAuth = async () => {
        setIsLoading(true);

        // 1. Check if there's a token in the URL (from OAuth callback)
        const urlParams = new URLSearchParams(window.location.search);
        const urlToken = urlParams.get('token');
        if (urlToken) {
            localStorage.setItem('vl_token', urlToken);
            // We cannot set vl_user_enterprise yet because we don't have user info
            
            // Immediately sync API client so the /me request works
            apiClient.setToken(urlToken);
            
            // Fetch user profile immediately
            try {
                const res = await apiClient.get<User>('/auth/me');
                if (res.success && res.data) {
                    const freshUser = ensureOrgContext(res.data);
                    setUser(freshUser);
                    syncApiClient(freshUser, urlToken);
                    localStorage.setItem('vl_user_enterprise', JSON.stringify(freshUser));
                    
                    // Delay removing the token from the URL until AFTER we've set the user state.
                    // This prevents the ProtectedRoute from flashing and redirecting to /login
                    // before the AuthContext has finished initializing.
                    setTimeout(() => {
                        window.history.replaceState({}, document.title, window.location.pathname);
                    }, 0);
                    
                    setIsLoading(false);
                    return; // Successfully logged in via OAuth URL token
                }
            } catch (e) {
                console.error("Failed to fetch user profile with OAuth token", e);
                localStorage.removeItem('vl_token'); // Cleanup invalid token
            }
        }

        // 2. Normal restore flow from localStorage
        const storedUserStr = localStorage.getItem('vl_user_enterprise');
        const storedToken = localStorage.getItem('vl_token');

        if (storedUserStr && storedToken) {
            try {
                let storedUser = JSON.parse(storedUserStr);
                // 恢复时确保上下文正确
                storedUser = ensureOrgContext(storedUser);
                syncApiClient(storedUser, storedToken);
                setUser(storedUser);

                // 异步验证并刷新最新状态
                authService.getCurrentUser(storedUser.id).then(res => {
                    if (res.success && res.data) {
                        // 注意：这里也要传入旧的组织列表作为 backup，除非后端接口确保每次都带 orgs
                        const freshUser = ensureOrgContext(res.data, storedUser.organizations);
                        
                        // Prevent infinite re-renders by doing deep comparison or specific field checks
                        setUser(prevUser => {
                            // Only update if there are meaningful changes (id, role, or org context)
                            if (prevUser && 
                                prevUser.id === freshUser.id && 
                                prevUser.orgRole === freshUser.orgRole &&
                                prevUser.currentOrgId === freshUser.currentOrgId &&
                                prevUser.organization?.name === freshUser.organization?.name) {
                                return prevUser; // Return same reference to avoid trigger
                            }
                            localStorage.setItem('vl_user_enterprise', JSON.stringify(freshUser));
                            return freshUser;
                        });
                        syncApiClient(freshUser);
                    }
                });
            } catch (e) {
                console.error("Session restore failed", e);
            }
        }
        setIsLoading(false);
    };

    initializeAuth();
  }, []);

  // Poll for user updates (permissions, roles, status) every 60 seconds
  // NOTE: Disabled continuous polling to prevent infinite loops and reduce network spam.
  // We now rely on explicit refresh triggers when data changes (e.g. org switch, profile update).
  /*
  useEffect(() => {
      if (!user) return;
      
      const interval = setInterval(() => {
          refreshUser().catch(console.error);
      }, 60000); // 1 minute polling

      return () => clearInterval(interval);
  }, [user?.id]); // Restart if user ID changes
  */

  const login = async (email: string, password?: string) => {
    setIsLoading(true);
    try {
        const response = await authService.login(email, password);
        console.log('login response', response);
        if (response.success && response.data) {
            const rawData = response.data as any;
            const token = rawData.access_token;
            const userData = response.data;
            

            if (token) localStorage.setItem('vl_token', token);
            
            // 登录时后端返回了完整的 orgs，直接处理
            const userWithContext = ensureOrgContext(userData);
            setUser(userWithContext);
            syncApiClient(userWithContext, token);
            localStorage.setItem('vl_user_enterprise', JSON.stringify(userWithContext));
            
            // 提示当前登录的组织
            if (userWithContext.organization?.name) {
                console.log(`Logged in to ${userWithContext.organization.name}`);
                // toast.success(`Logged in to ${userWithContext.organization.name}`); // 需确保 ToastContext 在此可用，但 AuthContext 通常在最外层
            }

            return { success: true, user: userWithContext };
        }
        return { success: false, error: response.error };
    } catch (e: any) {
        return { success: false, error: e.message };
    } finally {
        setIsLoading(false);
    }
  };

  const adminLogin = async () => {
      setIsLoading(true);
      try {
          const response = await authService.adminLogin();
          if (response.success && response.data) {
              const rawData = response.data as any;
              const token = rawData.access_token || "mock_admin_token";
              const userData = rawData.user || rawData;
              
              
              localStorage.setItem('vl_token', token);
              const userWithContext = ensureOrgContext(userData);
              setUser(userWithContext);
              syncApiClient(userWithContext, token);
              localStorage.setItem('vl_user_enterprise', JSON.stringify(userWithContext));
              return true;
          }
          return false;
      } finally {
          setIsLoading(false);
      }
  }

  const register = async (name: string, email: string, password?: string, company?: string) => {
    setIsLoading(true);
    try {
        const response = await authService.register(name, email, password, company);
        if (response.success && response.data) {
            const rawData = response.data as any;
            // AUTO-LOGIN: If backend returns user data, log them in immediately
            if (rawData.access_token) {
                const token = rawData.access_token;
                const userData = response.data;

                localStorage.setItem('vl_token', token);
                const userWithContext = ensureOrgContext(userData);
                setUser(userWithContext);
                syncApiClient(userWithContext, token);
                localStorage.setItem('vl_user_enterprise', JSON.stringify(userWithContext));
            }
            return { success: true };
        }
        return { success: false, error: response.error };
    } catch (e: any) {
        return { success: false, error: e.message || 'Registration failed' };
    } finally {
        setIsLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    localStorage.removeItem('vl_user_enterprise');
    localStorage.removeItem('vl_token');
    apiClient.clearToken();
  };

  const switchOrganization = async (orgId: string) => {
      if (!user) return false;
      
      try {
          // 1. 设置 API 客户端 header (Optimistic)
          apiClient.setOrganizationId(orgId);
          
          // 2. 调用后端切换接口 (Explicit Context Switch)
          // 这要求后端实现 POST /api/v1/orgs/switch 接口，返回更新后的 User 对象
          const response = await authService.switchOrganization(orgId);

          if (response.success && response.data) {
              const { access_token, permissions, org_role, current_org_id, organization } = response.data;
              apiClient.setToken(access_token);
              localStorage.setItem('vl_token', access_token);
              
              if (current_org_id) {
                  apiClient.setOrganizationId(current_org_id);
                  localStorage.setItem('vl_org_id', current_org_id);
              }

              setUser(prevUser => {
                  if (!prevUser) return null;
                  
                  const targetOrgLocal = prevUser.organizations?.find(o => o.id === (current_org_id || orgId));
                  const fallbackRole = targetOrgLocal?.role || 'member';

                  const updatedUser = { 
                      ...prevUser, 
                      currentOrgId: current_org_id || orgId,
                      org_id: current_org_id || orgId,
                      permissions: permissions || prevUser.permissions,
                      org_role: org_role || fallbackRole,
                      organization: organization || (targetOrgLocal ? {
                          id: targetOrgLocal.id,
                          name: targetOrgLocal.name,
                          billingEmail: prevUser.organization?.billingEmail || '',
                          plan: prevUser.organization?.plan || { id: 'starter', name: 'Starter', price: 0 }
                      } : prevUser.organization)
                  };
                  const finalUser = ensureOrgContext(updatedUser, prevUser.organizations);
                  localStorage.setItem('vl_user_enterprise', JSON.stringify(finalUser));
                  return finalUser;
              });
              
              // 如果没有返回 permissions (例如旧后端)，则需要刷新
              if (!permissions && !CONFIG.USE_MOCK) {
                  await refreshUser();
              }
              
              return true;
          } else {
              // 切换失败，回滚 Header
              console.error("Switch failed:", response.error);
              apiClient.setOrganizationId(user.currentOrgId || '');
              return false;
          }
      } catch (e) {
          console.error("Organization switch failed", e);
          apiClient.setOrganizationId(user.currentOrgId || '');
          return false;
      }
  };

  // ... (其余方法保持不变)
  const toggleUserStatus = async (targetUserId: string) => {
      if (!user || !user.isPlatformAdmin) return;
      await orgService.toggleUserStatus(user.id, targetUserId);
  }

  const inviteMember = async (email: string, role: OrgRole) => {
      if (!user) return;
      await orgService.inviteMember(user.id, email, role);
      refreshUser();
  }

  const updateMemberRole = async (memberId: string, role: OrgRole) => {
      if (!user) return;
      await orgService.updateMemberRole(user.id, memberId, role);
      refreshUser();
  }

  const removeMember = async (memberId: string) => {
      if (!user) return;
      await orgService.removeMember(user.id, memberId);
      refreshUser();
  }

  const updatePlan = async (planId: string) => {
      if (!user) return;
      await orgService.updatePlan(user.id, planId);
      refreshUser();
  }

  const getAvailableRoles = async () => {
      const res = await orgService.getAvailableRoles();
      return res.data || [];
  }

  const requestPasswordReset = async (email: string) => {
      return authService.requestPasswordReset(email);
  }
  const updateUserProfile = async (data: { name: string; avatar: string }) => {
      const res = await authService.updateProfile(data);
      if (res.success && res.data) {
          const freshUser = ensureOrgContext(res.data, user?.organizations);
          setUser(freshUser);
          localStorage.setItem('vl_user_enterprise', JSON.stringify(freshUser));
      }
      return res;
  }
  const updatePassword = async (curr: string, newP: string) => {
      return authService.updatePassword(user?.id || '', curr, newP);
  }

  const deleteAccount = async () => {
      if (!user) return { success: false, error: "Not logged in" };
      const res = await authService.deleteAccount(user.id);
      if (res.success) {
          logout();
      }
      return res;
  }

  return (
    <AuthContext.Provider value={{ 
        user, 
        login, adminLogin, register, requestPasswordReset, logout, 
        updateUserProfile, updatePassword, deleteAccount,
        switchOrganization,
        toggleUserStatus, 
        inviteMember, removeMember, updatePlan, updateMemberRole, getAvailableRoles,
        isLoading, refreshUser, setUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};
