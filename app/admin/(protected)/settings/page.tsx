'use client'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth'
import { auth } from '@/lib/firebase/client'
import { useRouter } from 'next/navigation'
import { useCurrentUser, useAuthStore } from '@/stores/auth.store'
import { useUpdateUser } from '@/hooks/mutations/useUpdateUser'
import { useExportBackup } from '@/hooks/mutations/useExportBackup'
import { authFetch } from '@/lib/auth/token'
import { toast } from 'sonner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/admin/forms/FormField'
import { ImageField } from '@/components/admin/forms/ImageField'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { useContentQuery } from '@/hooks/queries/useContentQuery'
import { useSaveContent } from '@/hooks/mutations/useSaveContent'
import { Loader2, AlertTriangle } from 'lucide-react'
import { AvatarWithFallback } from '@/components/admin/shared/AvatarWithFallback'
import { NotificationSettings } from '@/components/admin/notifications/NotificationSettings'

const profileSchema = z.object({
  displayName: z.string().min(2).max(80),
  photoURL:    z.string().optional(),
})

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword:     z.string().min(8),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: 'Passwords must match', path: ['confirmPassword'],
})

export default function SettingsPage() {
  const { t }  = useTranslation('admin')
  const user   = useCurrentUser()
  const router = useRouter()
  const isSuperAdmin = user?.role === 'super_admin'

  const updateUser   = useUpdateUser()
  const exportBackup = useExportBackup()

  const [confirmInput, setConfirmInput] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const profileForm = useForm({ resolver: zodResolver(profileSchema), defaultValues: {
    displayName: user?.displayName ?? '',
    photoURL:    user?.photoURL ?? '',
  }})

  const passwordForm = useForm({ resolver: zodResolver(passwordSchema) })

  async function onProfileSubmit(data: z.infer<typeof profileSchema>) {
    if (!user) return
    updateUser.mutate({ uid: user.uid, data }, {
      onSuccess: (result) => {
        // Refresh the auth store so the sidebar avatar/name update immediately.
        const fresh = result?.user ?? data
        useAuthStore.getState().updateUser(fresh)
        profileForm.reset({ displayName: fresh.displayName ?? data.displayName, photoURL: fresh.photoURL ?? data.photoURL })
      },
    })
  }

  async function onPasswordSubmit(data: z.infer<typeof passwordSchema>) {
    setPasswordError('')
    const currentUser = auth.currentUser
    if (!currentUser?.email) return

    try {
      const cred = EmailAuthProvider.credential(currentUser.email, data.currentPassword)
      await reauthenticateWithCredential(currentUser, cred)
      await updatePassword(currentUser, data.newPassword)
      await authFetch('/api/admin/auth/session', { method: 'DELETE' })
      router.push('/admin/login')
      toast.success(t('settings.passwordUpdated'))
    } catch (err: unknown) {
      setPasswordError((err as Error)?.message ?? 'Failed to update password')
    }
  }

  const photoURL = profileForm.watch('photoURL')

  return (
    <div className="max-w-2xl">
      <PageHeader title={t('settings.title')} />

      <Tabs defaultValue="profile">
        <TabsList className="mb-4">
          <TabsTrigger value="profile">{t('settings.profile')}</TabsTrigger>
          {isSuperAdmin && <TabsTrigger value="site">{t('settings.site')}</TabsTrigger>}
          {isSuperAdmin && <TabsTrigger value="danger">⚠ {t('settings.dangerZone')}</TabsTrigger>}
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card className="p-6 dark:bg-sop-surface dark:border-sop-border space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b dark:border-sop-border">
              <AvatarWithFallback src={photoURL} name={user?.displayName} size="lg" />
              <div>
                <p className="font-semibold dark:text-sop-foreground">{user?.displayName}</p>
                <p className="text-sm text-muted-foreground dark:text-sop-muted">{user?.email}</p>
              </div>
            </div>

            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
              <FormField label={t('settings.displayName')} error={profileForm.formState.errors.displayName?.message}>
                <Input {...profileForm.register('displayName')} />
              </FormField>
              <FormField label={t('settings.avatarUrl')}>
                <ImageField
                  value={photoURL ?? ''}
                  onChange={(v) => profileForm.setValue('photoURL', v, { shouldDirty: true })}
                />
              </FormField>
              <Button type="submit" disabled={!profileForm.formState.isDirty || updateUser.isPending}>
                {updateUser.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : t('common.save')}
              </Button>
            </form>
          </Card>

          {/* Change Password */}
          <Card className="p-6 dark:bg-sop-surface dark:border-sop-border space-y-4 mt-4">
            <h3 className="font-semibold dark:text-sop-foreground">{t('settings.changePassword')}</h3>

            {passwordError && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 text-red-700 dark:text-red-300 px-3 py-2 text-sm">
                <AlertTriangle className="h-4 w-4" />
                {passwordError}
              </div>
            )}

            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
              <FormField label={t('settings.currentPassword')} error={passwordForm.formState.errors.currentPassword?.message}>
                <Input type="password" {...passwordForm.register('currentPassword')} />
              </FormField>
              <FormField label={t('settings.newPassword')} error={passwordForm.formState.errors.newPassword?.message}>
                <Input type="password" {...passwordForm.register('newPassword')} />
              </FormField>
              <FormField label={t('settings.confirmPassword')} error={passwordForm.formState.errors.confirmPassword?.message}>
                <Input type="password" {...passwordForm.register('confirmPassword')} />
              </FormField>
              <Button type="submit">Update Password</Button>
            </form>
          </Card>

          <NotificationSettings />
        </TabsContent>

        {/* Site Tab */}
        {isSuperAdmin && (
          <TabsContent value="site">
            <SiteSettingsForm />
          </TabsContent>
        )}

        {/* Danger Zone */}
        {isSuperAdmin && (
          <TabsContent value="danger">
            <Card className="p-6 dark:bg-sop-surface dark:border-red-900/30 border-red-200 space-y-6">
              <h3 className="font-semibold text-red-600 dark:text-red-400">{t('settings.dangerZone')}</h3>

              <div className="space-y-2">
                <p className="text-sm dark:text-sop-foreground">{t('settings.exportJson')}</p>
                <p className="text-xs text-muted-foreground dark:text-sop-muted">{t('settings.exportDesc')}</p>
                <div className="space-y-2">
                  <p className="text-xs dark:text-sop-muted">{t('settings.confirmAction')}</p>
                  <Input
                    value={confirmInput}
                    onChange={(e) => setConfirmInput(e.target.value)}
                    placeholder={t('settings.confirmPlaceholder')}
                    className="max-w-xs font-mono"
                  />
                  <Button
                    variant="secondary"
                    className="border-red-200 dark:border-red-700"
                    disabled={confirmInput !== 'CONFIRM' || exportBackup.isPending}
                    onClick={() => exportBackup.mutate()}
                  >
                    {exportBackup.isPending ? <Loader2 className="h-4 w-4 animate-spin me-2" /> : null}
                    {t('settings.exportJson')}
                  </Button>
                </div>
              </div>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}

function SiteSettingsForm() {
  const { t } = useTranslation('admin')
  const { data, isLoading } = useContentQuery<Record<string, string>>('settings')
  const saveMutation = useSaveContent('settings')
  const { register, handleSubmit, watch, setValue, formState: { isDirty } } = useForm<Record<string, string>>()

  return (
    <Card className="p-6 dark:bg-sop-surface dark:border-sop-border space-y-4">
      <form onSubmit={handleSubmit((data) => saveMutation.mutate(data))} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <FormField label={t('settings.siteNameEN')}>
            <Input {...register('siteNameEN')} />
          </FormField>
          <FormField label={t('settings.siteNameAR')}>
            <Input {...register('siteNameAR')} dir="rtl" className="font-arabic" />
          </FormField>
        </div>
        <FormField label={t('settings.analyticsId')}>
          <Input {...register('analyticsId')} placeholder="G-XXXXXXXXXX" />
        </FormField>
        <FormField label={t('settings.contactEmail')}>
          <Input {...register('contactEmail')} type="email" />
        </FormField>
        <Button type="submit" disabled={!isDirty || saveMutation.isPending}>
          {saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : t('common.save')}
        </Button>
      </form>
    </Card>
  )
}
