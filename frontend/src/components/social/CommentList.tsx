import { useState, useEffect } from 'react'
import { commentsApi } from '../../api/comments'
import { Avatar } from '../common/Avatar'
import { Button } from '../common/Button'
import { useAuth } from '../../hooks/useAuth'
import type { Comment } from '../../types'

interface CommentListProps {
  targetType: string
  targetId: string
}

export function CommentList({ targetType, targetId }: CommentListProps) {
  const { user } = useAuth()
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    commentsApi.list(targetType, targetId).then(setComments).catch(() => {})
  }, [targetType, targetId])

  async function submitComment() {
    if (!newComment.trim() || !user) return
    setLoading(true)
    try {
      const comment = await commentsApi.create({ target_type: targetType, target_id: targetId, content: newComment })
      setComments((c) => [...c, comment])
      setNewComment('')
    } catch {
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-4 border-t-2 border-gray-100 pt-4">
      <div className="flex flex-col gap-3 mb-3">
        {comments.map((c) => (
          <div key={c.id} className="flex gap-2">
            <Avatar src={c.user_avatar_url} name={c.user_display_name} size="sm" />
            <div className="flex-1 bg-gray-50 border-2 border-gray-200 px-3 py-2">
              <div className="font-heading font-bold text-xs">{c.user_display_name}</div>
              <div className="font-body text-sm">{c.content}</div>
            </div>
          </div>
        ))}
      </div>
      {user && (
        <div className="flex gap-2">
          <input
            className="input-brutal flex-1 py-2"
            placeholder="Написать комментарий..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitComment()}
          />
          <Button onClick={submitComment} loading={loading} size="sm">
            Отправить
          </Button>
        </div>
      )}
    </div>
  )
}
