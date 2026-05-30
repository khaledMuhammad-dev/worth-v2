'use client'
import { useParams, useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { toast } from 'sonner'
import { useUserQuery } from '@/hooks/queries/useUsersQuery'
import { useUpdateUser } from '@/hooks/mutations/useUpdateUser'
import { useCreateUser } from '@/hooks/mutations/useCreateUser'
import { useResendUserInvite } from '@/hooks/mutations/useResendUserInvite'
import {
  createUserSchema,
  updateUserSchema,
  type CreateUserInput,
  type UpdateUserInput,
} from '@/schemas/user.schema'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Card } from '@/components/ui/card'
import { Loader2, ArrowLeft, Mail } from 'lucide-react'
import { AvatarWithFallback } from '@/components/admin/shared/AvatarWithFallback'
import { StatusBadge } from '@/components/admin/shared/StatusBadge'
import { FormField } from '@/components/admin/forms/FormField'
import { PageLoadingSkeleton } from '@/components/admin/shared/LoadingSkeleton'

export default function UserDetailPage() {
  const { t } = useTranslation('admin')
  const { uid } = useParams<{ uid: string }>()
  const router  = useRouter()
  const isNew   = uid === 'new'

  const { data: user, isLoading } = useUserQuery(isNew ? '' : uid)
  const updateUser = useUpdateUser()
  const createUser = useCreateUser()
  const resendInvite = useResendUserInvite()

  const createForm = useForm<CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      role:     'editor',
      isActive: true,
      photoURL: '',
    },
  })

  const editForm = useForm<UpdateUserInput>({
    resolver: zodResolver(updateUserSchema),
  })

  useEffect(() => {
    if (user && !isNew) {
      editForm.setValue('displayName', user.displayName)
      editForm.setValue('role', user.role)
      editForm.setValue('isActive', user.isActive)
      editForm.setValue('photoURL', user.photoURL ?? '')
    }
  }, [user, isNew, editForm])

  if (!isNew && isLoading) return <PageLoadingSkeleton />

  async function onCreateSubmit(data: CreateUserInput) {
    createUser.mutate(data, {
      onSuccess: (result) => {
        if (result.isExisting) {
          toast.success(t('users.inviteResent'))
        } else {
          toast.success(t('users.userCreatedWithInvite'))
        }
        router.push('/admin/users')
      },
    })
  }

  async function onEditSubmit(data: UpdateUserInput) {
    updateUser.mutate({ uid, data })
  }

  function handleResendInvite() {
    resendInvite.mutate(uid, {
      onSuccess: () => toast.success(t('users.inviteResent')),
    })
  }

  if (isNew) {
    const { register, handleSubmit, setValue, watch, formState: { errors, isValid } } = createForm
    const isActive = watch('isActive')

    return (
      <div className="max-w-2xl mx-auto">
        <PageHeader title={t('users.newUser')}>
          <Button variant="secondary" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 me-2" />
            {t('common.back')}
          </Button>
        </PageHeader>

        <p className="text-sm text-muted-foreground dark:text-sop-muted mb-6">
          {t('users.createUserDescription')}
        </p>

        <Card className="p-6 dark:bg-sop-surface dark:border-sop-border">
          <form onSubmit={handleSubmit(onCreateSubmit)} className="space-y-4">
            <FormField label={t('users.email')} required error={errors.email?.message}>
              <Input type="email" autoComplete="off" {...register('email')} />
            </FormField>

            <FormField label={t('users.name')} required error={errors.displayName?.message}>
              <Input {...register('displayName')} />
            </FormField>

            <FormField label={t('users.role')} required>
              <Select
                value={watch('role')}
                onValueChange={(v) => setValue('role', v as CreateUserInput['role'], { shouldValidate: true })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="super_admin">{t('users.super_admin')}</SelectItem>
                  <SelectItem value="admin">{t('users.admin')}</SelectItem>
                  <SelectItem value="editor">{t('users.editor')}</SelectItem>
                  <SelectItem value="viewer">{t('users.viewer')}</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField label={t('users.photoURL')}>
              <Input {...register('photoURL')} placeholder="https://..." />
            </FormField>

            <div className="flex items-center justify-between py-2">
              <Label>{t('users.status')}</Label>
              <Switch
                checked={isActive}
                onCheckedChange={(v) => setValue('isActive', v, { shouldValidate: true })}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => router.back()}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" disabled={!isValid || createUser.isPending}>
                {createUser.isPending ? (
                  <><Loader2 className="h-4 w-4 animate-spin me-2" />{t('common.saving')}</>
                ) : t('users.createUser')}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    )
  }

  const { register, handleSubmit, setValue, watch, formState: { errors, isDirty } } = editForm
  const isActive = watch('isActive')

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title={t('users.editUser')}>
        <Button variant="secondary" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 me-2" />
          {t('common.back')}
        </Button>
      </PageHeader>

      {user && (
        <div className="flex items-center gap-4 mb-6 p-4 rounded-xl bg-muted dark:bg-sop-elevated">
          <AvatarWithFallback src={user.photoURL} name={user.displayName} size="lg" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold dark:text-sop-foreground">{user.displayName}</p>
            <p className="text-sm text-muted-foreground dark:text-sop-muted">{user.email}</p>
            <StatusBadge status={user.role} className="mt-1" />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={resendInvite.isPending}
            onClick={handleResendInvite}
          >
            {resendInvite.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin me-2" />
            ) : (
              <Mail className="h-4 w-4 me-2" />
            )}
            {t('users.resendInvite')}
          </Button>
        </div>
      )}

      <Card className="p-6 dark:bg-sop-surface dark:border-sop-border">
        <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-4">
          <FormField label={t('users.name')} required error={errors.displayName?.message}>
            <Input {...register('displayName')} />
          </FormField>

          <FormField label={t('users.role')} required>
            <Select
              value={watch('role')}
              onValueChange={(v) => setValue('role', v as UpdateUserInput['role'], { shouldDirty: true })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="super_admin">{t('users.super_admin')}</SelectItem>
                <SelectItem value="admin">{t('users.admin')}</SelectItem>
                <SelectItem value="editor">{t('users.editor')}</SelectItem>
                <SelectItem value="viewer">{t('users.viewer')}</SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <FormField label={t('users.photoURL')}>
            <Input {...register('photoURL')} placeholder="https://..." />
          </FormField>

          <div className="flex items-center justify-between py-2">
            <Label>{t('users.status')}</Label>
            <Switch
              checked={isActive}
              onCheckedChange={(v) => setValue('isActive', v, { shouldDirty: true })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => router.back()}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={!isDirty || updateUser.isPending}>
              {updateUser.isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin me-2" />{t('common.saving')}</>
              ) : t('common.save')}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
