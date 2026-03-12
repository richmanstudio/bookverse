import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { listsApi } from '../api/lists'
import { Button } from '../components/common/Button'
import { Input, Textarea } from '../components/common/Input'
import { Modal } from '../components/common/Modal'
import { Skeleton } from '../components/common/Skeleton'
import { useUIStore } from '../stores/uiStore'
import { Link } from 'react-router-dom'
import type { BookList } from '../types'

export function Lists() {
  const { addToast } = useUIStore()
  const [lists, setLists] = useState<BookList[]>([])
  const [loading, setLoading] = useState(true)
  const [createModal, setCreateModal] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', is_public: true })
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    listsApi.getMyLists()
      .then(setLists)
      .catch(() => addToast('Ошибка загрузки', 'error'))
      .finally(() => setLoading(false))
  }, [])

  async function createList() {
    if (!form.title.trim()) return
    setCreating(true)
    try {
      const list = await listsApi.create(form)
      setLists((l) => [list, ...l])
      setCreateModal(false)
      setForm({ title: '', description: '', is_public: true })
      addToast('Список создан!', 'success')
    } catch {
      addToast('Ошибка создания', 'error')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-heading font-black text-4xl uppercase">МОИ СПИСКИ</h1>
        <Button onClick={() => setCreateModal(true)}>
          <Plus size={18} />
          Создать список
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col gap-4">
          {[1,2,3].map((i) => <Skeleton key={i} className="h-28 w-full" />)}
        </div>
      ) : lists.length === 0 ? (
        <div className="border-3 border-black p-10 text-center" style={{ boxShadow: '4px 4px 0px #000' }}>
          <div className="text-5xl mb-3">📋</div>
          <h2 className="font-heading font-bold text-xl mb-2">Нет списков</h2>
          <p className="font-body text-gray-600 mb-4">Создай тематическую подборку книг</p>
          <Button onClick={() => setCreateModal(true)}>Создать первый список</Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {lists.map((list) => (
            <Link
              key={list.id}
              to={`/lists/${list.id}`}
              className="border-3 border-black p-5 bg-white block transition-all hover:-translate-x-0.5 hover:-translate-y-0.5"
              style={{ boxShadow: '4px 4px 0px #000' }}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-heading font-bold text-xl">{list.title}</h3>
                  {list.description && (
                    <p className="font-body text-sm text-gray-600 mt-1">{list.description}</p>
                  )}
                  <div className="flex gap-4 mt-2">
                    <span className="text-xs font-body text-gray-500">{list.books_count} книг</span>
                    <span className="text-xs font-body text-gray-500">{list.followers_count} подписчиков</span>
                    <span
                      className="text-xs font-bold px-2 py-0.5 border-2 border-black"
                      style={{ backgroundColor: list.is_public ? '#34D399' : '#e5e7eb' }}
                    >
                      {list.is_public ? 'Публичный' : 'Приватный'}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Создать список">
        <div className="flex flex-col gap-4">
          <Input
            label="Название"
            placeholder="Мои любимые книги"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Textarea
            label="Описание (необязательно)"
            placeholder="О чём этот список..."
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <label className="flex items-center gap-2 font-body cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_public}
              onChange={(e) => setForm({ ...form, is_public: e.target.checked })}
              className="w-4 h-4 border-2 border-black"
            />
            <span className="font-heading font-bold text-sm">Публичный список</span>
          </label>
          <Button onClick={createList} loading={creating} className="w-full justify-center">
            Создать
          </Button>
        </div>
      </Modal>
    </div>
  )
}
