import { useState } from 'react';
import { COMMENTS } from '../data/comment.js';

const COMMENT_COUNT = 6;

function pickRandomComments() {
  // Partial Fisher-Yates shuffle: each comment can be picked only once.
  const pool = [...COMMENTS];
  const count = Math.min(COMMENT_COUNT, pool.length);

  for (let i = 0; i < count; i += 1) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, count);
}

export default function CommentShuffle() {
  const [visibleComments, setVisibleComments] = useState(() => pickRandomComments());

  const handleShuffle = () => {
    setVisibleComments(pickRandomComments());
  };

  const handleCommentClick = (videoUrl) => {
    if (!videoUrl) return;
    window.open(videoUrl, '_blank', 'noopener noreferrer');
  };

  return (
    <div className="board comment-board reveal">
      <div className="board__hd comment-board__hd">
        <div>
          Tap a comment — real reactions
          <span className="tag">from videos people actually watched</span>
        </div>

        <button
          type="button"
          className="comment-shuffle-btn"
          onClick={handleShuffle}
        >
          shuffle comments
        </button>
      </div>

      <div className="comment-list">
        {visibleComments.map((comment) => (
          <button
            type="button"
            className="comment-card"
            key={comment.id}
            onClick={() => handleCommentClick(comment.videoUrl)}
          >
            <div className="comment-card__media">
              <img
                src={comment.image}
                alt={`TikTok comment ${comment.id}`}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement.classList.add('is-missing');
                }}
              />
            </div>

            <span className="comment-card__arrow" aria-hidden="true">
              ↗
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}