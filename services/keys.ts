
import { ServiceResponse, ApiScope, ApiKey, ApiKeyWithSecret } from '../types';
import { mockDb, generateApiKey } from './mockDb';
import { apiClient } from '../lib/api';
import { CONFIG } from './config';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const keyService = {
  // GET /console/keys - Should return keys WITHOUT secrets
  async getKeys(): Promise<ServiceResponse<ApiKey[]>> {
      if (CONFIG.USE_MOCK) {
          await delay(400);
          const userStr = localStorage.getItem('vl_user_enterprise');
          if (!userStr) return { success: false, error: "No session" };
          const user = JSON.parse(userStr);
          
          let keys: any[] = []; // No longer using user.apiKeys
          
          // If Owner, simulate seeing keys from other members (Mock Only)
          if (user.orgRole === 'owner' || user.orgRole === 'admin') {
              const otherMemberKey = generateApiKey('Mobile App (Dev Team)', ['ocr:read'], { 
                  id: 'u_dev1', 
                  name: 'Dev 1', 
                  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=dev1' 
              }, user.currentOrgId || 'org_mock');
              if (!keys.find((k: ApiKey) => k.name === otherMemberKey.name)) {
                  keys = [...keys, otherMemberKey];
              }
          }
          
          // SECURITY SIMULATION: Strip secrets
          const safeKeys = keys.map((k: any) => {
              const { secret, ...rest } = k;
              return rest;
          });
          
          return { success: true, data: safeKeys };
      } else {
          const response = await apiClient.get<any[]>('/console/keys');
          if (response.success && response.data) {
              // Map backend snake_case to frontend camelCase
              const mappedKeys: ApiKey[] = response.data.map(k => ({
                  id: k.id,
                  name: k.name,
                  prefix: k.prefix,
                  status: k.status,
                  scopes: k.scopes || [],
                  organizationId: k.organization_id || k.org_id,
                  createdBy: {
                      userId: k.created_by?.user_id || k.created_by?.id,
                      name: k.created_by?.name || 'Unknown',
                      avatar: k.created_by?.avatar || ''
                  },
                  createdAt: k.created_at,
                  lastUsedAt: k.last_used_at,
                  lastIp: k.last_ip,
                  ipWhitelist: k.ip_whitelist,
                  stats: k.stats ? {
                      totalRequests24h: k.stats.total_requests_24h || 0,
                      successRate: k.stats.success_rate || 0,
                      lastError: k.stats.last_error,
                      lastErrorAt: k.stats.last_error_at
                  } : undefined
              }));
              return { success: true, data: mappedKeys };
          }
          return { success: false, error: response.error };
      }
  },

  // POST /console/keys - Returns the key WITH secret (One time only)
  async createKey(userId: string, name: string, scopes: ApiScope[]): Promise<ServiceResponse<ApiKeyWithSecret>> {
    if (CONFIG.USE_MOCK) {
        return { success: false, error: "Not supported in MOCK mode" };
    } else {
        console.log('Creating key for user:', userId, 'with name:', name, 'and scopes:', scopes);
        return apiClient.post<ApiKeyWithSecret>('/console/keys', { name, scopes });
    }
  },

  async updateKey(userId: string, keyId: string, data: { scopes: ApiScope[] }): Promise<ServiceResponse<ApiKey>> {
      if (CONFIG.USE_MOCK) {
          return { success: false, error: "Not supported in MOCK mode" };
      }
      return apiClient.patch<ApiKey>(`/console/keys/${keyId}`, data);
  },

  async revokeKey(userId: string, keyId: string): Promise<ServiceResponse<void>> {
      if (CONFIG.USE_MOCK) {
          return { success: false, error: "Not supported in MOCK mode" };
      }
      return apiClient.delete<void>(`/console/keys/${keyId}`);
  },

  // GET /console/keys/:id/secret - Explicit Reveal Endpoint (Audited)
  async revealSecret(userId: string, keyId: string): Promise<ServiceResponse<{ secret: string, masked_secret: string }>> {
      if (CONFIG.USE_MOCK) {
          return { success: false, error: "Not supported in MOCK mode" };
      }
      return apiClient.get<{ secret: string, masked_secret: string }>(`/console/keys/${keyId}/secret`);
  }
};
