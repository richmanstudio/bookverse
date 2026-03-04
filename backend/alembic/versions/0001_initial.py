"""initial

Revision ID: 0001
Revises:
Create Date: 2026-03-16

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = '0001'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'users',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('first_name', sa.String(50), nullable=False),
        sa.Column('last_name', sa.String(50), nullable=False),
        sa.Column('username', sa.String(30), unique=True, nullable=False),
        sa.Column('email', sa.String(255), unique=True, nullable=False),
        sa.Column('password_hash', sa.String(255), nullable=False),
        sa.Column('bio', sa.Text, nullable=True),
        sa.Column('avatar_url', sa.String(500), nullable=True),
        sa.Column('level', sa.Integer, default=1),
        sa.Column('is_public', sa.Boolean, default=True),
        sa.Column('created_at', sa.DateTime(timezone=True)),
    )
    op.create_index('ix_users_username', 'users', ['username'])

    op.create_table(
        'books',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('google_book_id', sa.String(100), unique=True, nullable=True),
        sa.Column('title', sa.String(500), nullable=False),
        sa.Column('author', sa.String(300), nullable=False),
        sa.Column('cover_url', sa.String(500), nullable=True),
        sa.Column('isbn', sa.String(13), nullable=True),
        sa.Column('year', sa.Integer, nullable=True),
        sa.Column('pages', sa.Integer, nullable=True),
        sa.Column('genre', sa.String(100), nullable=True),
        sa.Column('description', sa.Text, nullable=True),
        sa.Column('avg_rating', sa.Float, default=0.0),
        sa.Column('ratings_count', sa.Integer, default=0),
        sa.Column('created_at', sa.DateTime(timezone=True)),
    )
    op.create_index('ix_books_google_book_id', 'books', ['google_book_id'])

    op.create_table(
        'user_books',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
        sa.Column('book_id', sa.String(36), sa.ForeignKey('books.id', ondelete='CASCADE'), nullable=False),
        sa.Column('shelf', sa.Enum('want', 'reading', 'finished', name='shelftype'), nullable=False),
        sa.Column('rating', sa.Integer, nullable=True),
        sa.Column('started_at', sa.Date, nullable=True),
        sa.Column('finished_at', sa.Date, nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True)),
        sa.UniqueConstraint('user_id', 'book_id', name='uq_user_book'),
    )
    op.create_index('ix_user_books_user_id', 'user_books', ['user_id'])
    op.create_index('ix_user_books_book_id', 'user_books', ['book_id'])

    op.create_table(
        'reviews',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE')),
        sa.Column('book_id', sa.String(36), sa.ForeignKey('books.id', ondelete='CASCADE')),
        sa.Column('content', sa.Text, nullable=False),
        sa.Column('rating', sa.Integer, nullable=False),
        sa.Column('likes_count', sa.Integer, default=0),
        sa.Column('created_at', sa.DateTime(timezone=True)),
    )
    op.create_index('ix_reviews_user_id', 'reviews', ['user_id'])
    op.create_index('ix_reviews_book_id', 'reviews', ['book_id'])

    op.create_table(
        'quotes',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE')),
        sa.Column('book_id', sa.String(36), sa.ForeignKey('books.id', ondelete='CASCADE')),
        sa.Column('content', sa.Text, nullable=False),
        sa.Column('page_number', sa.Integer, nullable=True),
        sa.Column('likes_count', sa.Integer, default=0),
        sa.Column('created_at', sa.DateTime(timezone=True)),
    )
    op.create_index('ix_quotes_user_id', 'quotes', ['user_id'])
    op.create_index('ix_quotes_book_id', 'quotes', ['book_id'])

    op.create_table(
        'follows',
        sa.Column('follower_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE')),
        sa.Column('following_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE')),
        sa.Column('created_at', sa.DateTime(timezone=True)),
        sa.PrimaryKeyConstraint('follower_id', 'following_id'),
        sa.CheckConstraint('follower_id != following_id', name='no_self_follow'),
    )

    op.create_table(
        'likes',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE')),
        sa.Column('target_type', sa.Enum('review', 'quote', name='liketargettype'), nullable=False),
        sa.Column('target_id', sa.String(36), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True)),
        sa.UniqueConstraint('user_id', 'target_type', 'target_id', name='uq_like'),
    )
    op.create_index('ix_likes_user_id', 'likes', ['user_id'])
    op.create_index('ix_likes_target_id', 'likes', ['target_id'])

    op.create_table(
        'comments',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE')),
        sa.Column('target_type', sa.Enum('review', 'quote', name='commenttargettype'), nullable=False),
        sa.Column('target_id', sa.String(36), nullable=False),
        sa.Column('content', sa.Text, nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True)),
    )
    op.create_index('ix_comments_user_id', 'comments', ['user_id'])
    op.create_index('ix_comments_target_id', 'comments', ['target_id'])

    op.create_table(
        'feed_events',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE')),
        sa.Column('event_type', sa.Enum('finished_book', 'wrote_review', 'added_quote', 'created_list', 'earned_badge', 'started_reading', name='feedeventtype'), nullable=False),
        sa.Column('target_type', sa.String(50), nullable=True),
        sa.Column('target_id', sa.String(36), nullable=True),
        sa.Column('metadata', sa.JSON, nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True)),
    )
    op.create_index('ix_feed_events_user_id', 'feed_events', ['user_id'])
    op.create_index('ix_feed_events_created_at', 'feed_events', ['created_at'])

    op.create_table(
        'book_lists',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE')),
        sa.Column('title', sa.String(200), nullable=False),
        sa.Column('description', sa.Text, nullable=True),
        sa.Column('is_public', sa.Boolean, default=True),
        sa.Column('followers_count', sa.Integer, default=0),
        sa.Column('created_at', sa.DateTime(timezone=True)),
    )
    op.create_index('ix_book_lists_user_id', 'book_lists', ['user_id'])

    op.create_table(
        'list_books',
        sa.Column('list_id', sa.String(36), sa.ForeignKey('book_lists.id', ondelete='CASCADE')),
        sa.Column('book_id', sa.String(36), sa.ForeignKey('books.id', ondelete='CASCADE')),
        sa.Column('position', sa.Integer, default=0),
        sa.PrimaryKeyConstraint('list_id', 'book_id'),
    )

    op.create_table(
        'badges',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('name', sa.String(100), nullable=False, unique=True),
        sa.Column('description', sa.Text, nullable=False),
        sa.Column('icon', sa.String(10), nullable=False),
        sa.Column('criteria_type', sa.String(50), nullable=False),
        sa.Column('criteria_value', sa.Integer, nullable=False),
    )

    op.create_table(
        'user_badges',
        sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE')),
        sa.Column('badge_id', sa.String(36), sa.ForeignKey('badges.id', ondelete='CASCADE')),
        sa.Column('earned_at', sa.DateTime(timezone=True)),
        sa.PrimaryKeyConstraint('user_id', 'badge_id'),
    )

    op.create_table(
        'notifications',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE')),
        sa.Column('type', sa.String(50), nullable=False),
        sa.Column('content', sa.Text, nullable=False),
        sa.Column('is_read', sa.Boolean, default=False),
        sa.Column('link', sa.String(200), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True)),
    )
    op.create_index('ix_notifications_user_id', 'notifications', ['user_id'])


def downgrade() -> None:
    op.drop_table('notifications')
    op.drop_table('user_badges')
    op.drop_table('badges')
    op.drop_table('list_books')
    op.drop_table('book_lists')
    op.drop_table('feed_events')
    op.drop_table('comments')
    op.drop_table('likes')
    op.drop_table('follows')
    op.drop_table('quotes')
    op.drop_table('reviews')
    op.drop_table('user_books')
    op.drop_table('books')
    op.drop_table('users')
    op.execute('DROP TYPE IF EXISTS shelftype')
    op.execute('DROP TYPE IF EXISTS liketargettype')
    op.execute('DROP TYPE IF EXISTS commenttargettype')
    op.execute('DROP TYPE IF EXISTS feedeventtype')
