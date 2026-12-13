'use client'

import { useState } from 'react'
import { Camera, Dog, Plus, Trash2, X } from 'lucide-react'
import { actions, useAppState } from '@/lib/store'
import { Card, EmptyState, PageTitle, btn, field, label } from '@/components/app/ui'
import { readImage } from '@/lib/image'

export function PetsScreen() {
  const s = useAppState()!
  const pets = s.pets.filter((p) => p.ownerEmail === s.session!.email)
  const [open, setOpen] = useState(pets.length === 0)

  return (
    <>
      <PageTitle
        title="Meus pets"
        subtitle="Informações que ajudam o prestador a cuidar melhor."
        action={
          !open && (
            <button type="button" className={btn.primary} onClick={() => setOpen(true)}>
              <Plus className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Adicionar pet</span>
              <span className="sr-only sm:hidden">Adicionar pet</span>
            </button>
          )
        }
      />

      {open && <PetForm onClose={() => setOpen(false)} />}

      {pets.length === 0 && !open ? (
        <EmptyState icon={Dog} title="Nenhum pet cadastrado" text="Adicione seu pet para fazer reservas." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {pets.map((p) => (
            <Card key={p.id} className="overflow-hidden">
              {p.image ? (
                <img src={p.image || '/placeholder.svg'} alt={p.name} className="aspect-[4/3] w-full object-cover" />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-surface-variant text-brand">
                  <Dog className="size-12" aria-hidden="true" />
                </div>
              )}
              <div className="flex flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-heading text-headline-md font-bold">{p.name}</h2>
                    <p className="text-body-md text-muted-foreground">
                      {p.breed} · {p.age} · {p.weightKg.toLocaleString('pt-BR')} kg
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remover ${p.name}`}
                    onClick={() => confirm(`Remover ${p.name}?`) && actions.removePet(p.id)}
                    className="flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive-container hover:text-on-destructive-container"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
                {p.notes && <p className="rounded-md bg-muted p-3 text-body-md text-pretty">{p.notes}</p>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  )
}

function PetForm({ onClose }: { onClose: () => void }) {
  const s = useAppState()!
  const [form, setForm] = useState({ name: '', breed: '', age: '', weightKg: '', notes: '' })
  const [image, setImage] = useState<string>()
  const [error, setError] = useState('')
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.breed.trim()) return setError('Nome e raça são obrigatórios.')
    const weight = Number(form.weightKg.replace(',', '.'))
    if (!weight || weight <= 0 || weight > 120) return setError('Informe um peso válido.')
    actions.addPet({
      ownerEmail: s.session!.email,
      name: form.name.trim(),
      breed: form.breed.trim(),
      age: form.age.trim() || 'Não informado',
      weightKg: weight,
      notes: form.notes.trim(),
      image,
    })
    onClose()
  }

  return (
    <Card className="p-4 lg:p-6">
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <div className="flex items-center justify-between">
          <h2 className="text-headline-md font-semibold">Novo pet</h2>
          <button type="button" onClick={onClose} aria-label="Fechar" className="flex size-10 items-center justify-center rounded-full hover:bg-muted">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ['name', 'Nome', 'Thor'],
              ['breed', 'Raça', 'Bulldog francês'],
              ['age', 'Idade', '3 anos'],
              ['weightKg', 'Peso (kg)', '12'],
            ] as const
          ).map(([k, l, ph]) => (
            <div key={k} className="flex flex-col gap-1.5">
              <label htmlFor={`pet-${k}`} className={label}>
                {l}
              </label>
              <input id={`pet-${k}`} value={form[k]} onChange={set(k)} placeholder={ph} inputMode={k === 'weightKg' ? 'decimal' : undefined} className={field} />
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="pet-notes" className={label}>
            Cuidados especiais
          </label>
          <textarea id="pet-notes" rows={3} value={form.notes} onChange={set('notes')} placeholder="Alergias, medicamentos, medos..." className={`${field} py-2.5`} />
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-dashed p-3 text-body-md hover:bg-muted">
          {image ? (
            <img src={image || '/placeholder.svg'} alt="Pré-visualização" className="size-12 rounded-md object-cover" />
          ) : (
            <Camera className="size-5 text-brand" aria-hidden="true" />
          )}
          {image ? 'Trocar foto' : 'Adicionar foto (opcional)'}
          <input type="file" accept="image/*" className="sr-only" onChange={async (e) => setImage(await readImage(e.target.files?.[0]))} />
        </label>
        {error && (
          <p role="alert" className="rounded-md bg-destructive-container p-3 text-body-md text-on-destructive-container">
            {error}
          </p>
        )}
        <div className="flex gap-2 sm:justify-end">
          <button type="button" onClick={onClose} className={`${btn.secondary} flex-1 sm:flex-none`}>
            Cancelar
          </button>
          <button type="submit" className={`${btn.primary} flex-1 sm:flex-none`}>
            Salvar pet
          </button>
        </div>
      </form>
    </Card>
  )
}
