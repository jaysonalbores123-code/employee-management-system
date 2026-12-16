import { useEffect, useState } from 'react'
import { EMPLOYEE_TABLE, type Employee, type EmployeeFormValues } from '@/types/employee'
import { notifyTransaction } from '@/utils/notify'
import { decryptPhone, encryptPhone } from '@/utils/crypto'
import { supabaseRest } from '@/utils/supabaseRest'

const sortByFirstName = (list: Employee[]) => [...list].sort((a, b) => a.f_name.localeCompare(b.f_name))

async function decryptEmployee(emp: Employee): Promise<Employee> {
  return { ...emp, phone: await decryptPhone(emp.phone) }
}

export function useEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    supabaseRest<Employee[]>(`${EMPLOYEE_TABLE}?select=*&order=f_name.asc`).then(async ({ ok, data }) => {
      if (!active) return
      if (ok && Array.isArray(data)) {
        const next = await Promise.all(data.map(decryptEmployee))
        setEmployees(sortByFirstName(next))
      }
      setLoading(false)
    })
    return () => { active = false }
  }, [])

  const addEmployee = async (values: EmployeeFormValues) => {
    const payload = { ...values, phone: await encryptPhone(values.phone) }
    const { ok, data } = await supabaseRest<Employee[]>(EMPLOYEE_TABLE, {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(payload),
    })
    if (ok) {
      const saved = data?.[0] ? await decryptEmployee(data[0]) : { id: crypto.randomUUID(), ...values }
      setEmployees((prev) => sortByFirstName([...prev, saved]))
    }
    notifyTransaction(ok, 'Employee added', 'Failed to add employee')
  }

  const updateEmployee = async (id: string, values: EmployeeFormValues) => {
    const payload = { ...values, phone: await encryptPhone(values.phone) }
    const { ok } = await supabaseRest<Employee[]>(`${EMPLOYEE_TABLE}?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(payload),
    })
    if (ok) setEmployees((prev) => sortByFirstName(prev.map((emp) => (emp.id === id ? { ...emp, ...values } : emp))))
    notifyTransaction(ok, 'Employee updated', 'Failed to update employee')
  }

  const deleteEmployee = async (id: string) => {
    const { ok } = await supabaseRest<null>(`${EMPLOYEE_TABLE}?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' })
    if (ok) setEmployees((prev) => prev.filter((emp) => emp.id !== id))
    notifyTransaction(ok, 'Employee deleted', 'Failed to delete employee')
  }

  return { employees, loading, addEmployee, updateEmployee, deleteEmployee }
}
