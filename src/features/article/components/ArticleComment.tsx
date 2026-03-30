import { Link } from 'react-router-dom';
import type { Comment } from '../models/comment.model';
import { defaultImage } from '../../../shared/utils/defaultImage';
import { useAuth } from '../../../core/auth/useAuth';

interface Props {
  comment: Comment;
  onDelete: () => void;
}

export default function ArticleComment({ comment, onDelete }: Props) {
  const { currentUser } = useAuth();
  const canModify = currentUser?.username === comment.author.username;

  const date = new Date(comment.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="card">
      <div className="card-block">
        <p className="card-text">{comment.body}</p>
      </div>
      <div className="card-footer">
        <Link className="comment-author" to={`/profile/${comment.author.username}`}>
          <img
            src={defaultImage(comment.author.image)}
            className="comment-author-img"
            alt={comment.author.username}
          />
        </Link>
        &nbsp;
        <Link className="comment-author" to={`/profile/${comment.author.username}`}>
          {comment.author.username}
        </Link>
        <span className="date-posted">{date}</span>
        {canModify && (
          <span className="mod-options">
            <i className="ion-trash-a" onClick={onDelete} style={{ cursor: 'pointer' }}></i>
          </span>
        )}
      </div>
    </div>
  );
}
