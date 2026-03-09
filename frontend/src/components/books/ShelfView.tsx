import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import { Trash2, Star, GripVertical } from 'lucide-react'
import { Link } from 'react-router-dom'
import { booksApi } from '../../api/books'
import { useUIStore } from '../../stores/uiStore'
import type { UserBook } from '../../types'

interface ShelfViewProps {
  shelves: { id: string; title: string; color: string; books: UserBook[] }[]
  onUpdate: () => void
}

export function ShelfView({ shelves, onUpdate }: ShelfViewProps) {
  const { addToast } = useUIStore()

  async function handleDragEnd(result: DropResult) {
    if (!result.destination) return
    const sourceShelf = result.source.droppableId
    const destShelf = result.destination.droppableId
    if (sourceShelf === destShelf) return

    const bookId = result.draggableId
    try {
      await booksApi.updateShelf(bookId, { shelf: destShelf })
      addToast('Книга перемещена!', 'success')
      onUpdate()
    } catch {
      addToast('Ошибка перемещения', 'error')
    }
  }

  async function removeBook(userBookId: string) {
    try {
      await booksApi.removeFromShelf(userBookId)
      addToast('Книга удалена с полки', 'info')
      onUpdate()
    } catch {
      addToast('Ошибка', 'error')
    }
  }

  async function rateBook(userBookId: string, rating: number) {
    try {
      await booksApi.updateShelf(userBookId, { rating })
      addToast('Оценка сохранена!', 'success')
      onUpdate()
    } catch {
      addToast('Ошибка', 'error')
    }
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex flex-col gap-8">
        {shelves.map(({ id, title, color, books }) => (
          <div key={id}>
            <div className="flex items-center gap-3 mb-4">
              <div
                className="px-4 py-2 font-heading font-black text-lg uppercase border-3 border-black"
                style={{ backgroundColor: color, boxShadow: '3px 3px 0px #000' }}
              >
                {title}
              </div>
              <span className="font-heading font-bold text-gray-500">({books.length})</span>
            </div>

            <Droppable droppableId={id} direction="horizontal">
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`flex gap-4 flex-wrap min-h-32 p-3 border-3 border-dashed ${
                    snapshot.isDraggingOver ? 'border-black bg-yellow-50' : 'border-gray-300'
                  }`}
                >
                  {books.length === 0 && !snapshot.isDraggingOver && (
                    <p className="text-gray-400 font-body text-sm self-center mx-auto">
                      Перетащи книги сюда или добавь через поиск
                    </p>
                  )}
                  {books.map((ub, index) => (
                    <Draggable key={ub.id} draggableId={ub.id} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className={`w-32 flex flex-col border-3 border-black bg-white transition-shadow ${
                            snapshot.isDragging ? 'rotate-3' : ''
                          }`}
                          style={{
                            ...provided.draggableProps.style,
                            boxShadow: snapshot.isDragging ? '8px 8px 0px #000' : '4px 4px 0px #000',
                          }}
                        >
                          <div {...provided.dragHandleProps} className="p-1 border-b-2 border-gray-200 flex justify-center cursor-grab">
                            <GripVertical size={14} className="text-gray-400" />
                          </div>
                          <Link to={`/book/${ub.book.id}`}>
                            {ub.book.cover_url ? (
                              <img
                                src={ub.book.cover_url}
                                alt={ub.book.title}
                                className="w-full border-b-2 border-gray-200"
                                style={{ height: 100, objectFit: 'cover' }}
                              />
                            ) : (
                              <div className="w-full flex items-center justify-center" style={{ height: 100, backgroundColor: color }}>
                                <span className="text-xs font-bold text-center px-1">📚</span>
                              </div>
                            )}
                          </Link>
                          <div className="p-2 flex flex-col gap-1 flex-1">
                            <Link to={`/book/${ub.book.id}`}>
                              <p className="font-heading font-bold text-xs leading-tight line-clamp-2 hover:underline">
                                {ub.book.title}
                              </p>
                            </Link>
                            {id === 'finished' && (
                              <div className="flex gap-0.5">
                                {[1,2,3,4,5].map((s) => (
                                  <button key={s} onClick={() => rateBook(ub.id, s)} type="button">
                                    <Star
                                      size={10}
                                      className={s <= (ub.rating || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                                    />
                                  </button>
                                ))}
                              </div>
                            )}
                            <button
                              onClick={() => removeBook(ub.id)}
                              className="mt-auto p-1 border border-gray-200 hover:bg-red-50 hover:border-red-300 transition-colors flex justify-center"
                            >
                              <Trash2 size={10} className="text-gray-400" />
                            </button>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  )
}
