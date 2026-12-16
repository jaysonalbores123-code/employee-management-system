import { useState, type FormEvent } from 'react'
import { Button, CloseButton, Dialog, Field, Input, Portal, SimpleGrid, Text } from '@chakra-ui/react'
import { EMPTY_EMPLOYEE_FORM, EMPLOYEE_FIELDS, type Employee, type EmployeeFormValues } from '@/types/employee'

interface EmployeeFormDialogProps {
  open: boolean
  employee: Employee | null
  onClose: () => void
  onSubmit: (values: EmployeeFormValues) => Promise<void>
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?\d[\d\s-]{9,14}$/

function validate(values: EmployeeFormValues): Partial<Record<keyof EmployeeFormValues, string>> {
  const errs: Partial<Record<keyof EmployeeFormValues, string>> = {}
  const f = values.f_name.trim()
  const l = values.l_name.trim()
  const email = values.email.trim()
  const phone = values.phone.trim()
  if (!f) errs.f_name = 'First name is required.'
  else if (f.length < 2) errs.f_name = 'First name is too short.'
  if (!l) errs.l_name = 'Last name is required.'
  else if (l.length < 2) errs.l_name = 'Last name is too short.'
  if (!email) errs.email = 'Email is required.'
  else if (!EMAIL_RE.test(email)) errs.email = 'Enter a valid email address.'
  if (!phone) errs.phone = 'Phone is required.'
  else if (!PHONE_RE.test(phone)) errs.phone = 'Enter a valid phone number (10-15 digits).'
  if (values.m_name.trim().length > 50) errs.m_name = 'Middle name is too long.'
  if (values.ext_name.trim().length > 20) errs.ext_name = 'Extension is too long.'
  return errs
}

export default function EmployeeFormDialog({ open, employee, onClose, onSubmit }: EmployeeFormDialogProps) {
  const [values, setValues] = useState<EmployeeFormValues>(() => (employee ? { f_name: employee.f_name, m_name: employee.m_name, l_name: employee.l_name, ext_name: employee.ext_name, email: employee.email, phone: employee.phone } : EMPTY_EMPLOYEE_FORM))
  const [errors, setErrors] = useState<Partial<Record<keyof EmployeeFormValues, string>>>({})
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const next = { ...values, f_name: values.f_name.trim(), m_name: values.m_name.trim(), l_name: values.l_name.trim(), ext_name: values.ext_name.trim(), email: values.email.trim().toLowerCase(), phone: values.phone.trim() }
    const errs = validate(next)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setSaving(true)
    try {
      await onSubmit(next)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={(details) => { if (!details.open) onClose() }} placement='center'>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner px='1rem'>
          <Dialog.Content maxW='32rem' borderRadius='sm'>
            <form onSubmit={handleSubmit} noValidate>
              <Dialog.Header>
                <Dialog.Title fontSize='1.125rem'>{employee ? 'Update Employee' : 'Add Employee'}</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>
                <SimpleGrid columns={{ base: 1, md: 2 }} gap='0.875rem'>
                  {EMPLOYEE_FIELDS.map((field) => (
                    <Field.Root key={field.key} required={field.required} invalid={Boolean(errors[field.key])}>
                      <Field.Label fontSize='0.8125rem'>{field.label}</Field.Label>
                      <Input type={field.type ?? 'text'} value={values[field.key]} onChange={(e) => { setValues((prev) => ({ ...prev, [field.key]: e.target.value })); if (errors[field.key]) setErrors((p) => ({ ...p, [field.key]: undefined })) }} placeholder={field.placeholder} h='2.5rem' fontSize='0.875rem' maxLength={field.key === 'phone' ? 20 : 100} />
                      {errors[field.key] && <Text fontSize='0.75rem' color='fg.error'>{errors[field.key]}</Text>}
                    </Field.Root>
                  ))}
                </SimpleGrid>
              </Dialog.Body>
              <Dialog.Footer gap='0.5rem'>
                <Button type='button' variant='outline' size='sm' onClick={onClose}>Cancel</Button>
                <Button type='submit' size='sm' loading={saving}>{employee ? 'Update' : 'Add'}</Button>
              </Dialog.Footer>
              <Dialog.CloseTrigger asChild>
                <CloseButton size='sm' />
              </Dialog.CloseTrigger>
            </form>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
