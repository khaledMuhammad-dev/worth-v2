export type AdminRole = 'super_admin' | 'admin' | 'editor' | 'viewer'

export interface AdminUser {
  uid:           string
  email:         string
  displayName:   string
  photoURL?:     string
  role:          AdminRole
  isActive:      boolean
  createdAt:     string
  updatedAt:     string
  lastLoginAt?:  string
}

export interface RoleDefinition {
  id:          string
  name:        string
  permissions: string[]
  isSystem:    boolean
  updatedAt:   string
}

export interface Permission {
  id:       string
  label:    string
  group:    string
  resource: string
  action:   string
}
