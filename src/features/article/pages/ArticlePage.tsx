import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import type { Article } from '../models/article.model';
import type { Comment } from '../models/comment.model';
import type { Profile } from '../../profile/models/profile.model';
import type { Errors } from '../../../core/models/errors.model';
import { articlesService } from '../services/articlesService';
import { commentsService } from '../services/commentsService';
import { useAuth } from '../../../core/auth/useAuth';
import ArticleMeta from '../components/ArticleMeta';
import FavoriteButton from '../components/FavoriteButton';
import FollowButton from '../../profile/components/FollowButton';
import ArticleComment from '../components/ArticleComment';
import ListErrors from '../../../shared/components/ListErrors';
import { defaultImage } from '../../../shared/utils/defaultImage';

export default function ArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { currentUser, isAuthenticated } = useAuth();

  const [article, setArticle] = useState<Article | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadErrors, setLoadErrors] = useState<Errors | null>(null);

  const [commentBody, setCommentBody] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [commentFormErrors, setCommentFormErrors] = useState<Errors | null>(null);
  const [deleteCommentErrors, setDeleteCommentErrors] = useState<Errors | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [bodyHtml, setBodyHtml] = useState('');

  const cancelled = useRef(false);

  useEffect(() => {
    cancelled.current = false;
    if (!slug) return;

    Promise.all([articlesService.get(slug), commentsService.getAll(slug)]).then(
      ([art, cmts]) => {
        if (cancelled.current) return;
        setArticle(art);
        setComments(cmts);
      },
      (err) => {
        if (cancelled.current) return;
        setLoadErrors(err?.errors ? err : { errors: { error: ['Failed to load article'] } });
      },
    );

    return () => {
      cancelled.current = true;
    };
  }, [slug]);

  // Render markdown whenever article body changes
  useEffect(() => {
    if (!article?.body) return;
    const raw = marked.parse(article.body) as string;
    setBodyHtml(DOMPurify.sanitize(raw));
  }, [article?.body]);

  const canModify = !!currentUser && article?.author.username === currentUser.username;

  const handleToggleFavorite = (favorited: boolean) => {
    setArticle((prev) =>
      prev
        ? {
            ...prev,
            favorited,
            favoritesCount: favorited ? prev.favoritesCount + 1 : prev.favoritesCount - 1,
          }
        : prev,
    );
  };

  const handleToggleFollowing = (profile: Profile) => {
    setArticle((prev) =>
      prev ? { ...prev, author: { ...prev.author, following: profile.following } } : prev,
    );
  };

  const handleDeleteArticle = async () => {
    if (!article) return;
    setIsDeleting(true);
    await articlesService.delete(article.slug);
    navigate('/');
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!article || !commentBody.trim()) return;
    setIsSubmitting(true);
    setCommentFormErrors(null);
    try {
      const comment = await commentsService.add(article.slug, commentBody);
      setComments((prev) => [comment, ...prev]);
      setCommentBody('');
    } catch (err: unknown) {
      setCommentFormErrors((err as Errors) ?? { errors: { error: ['Failed to post comment'] } });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteComment = async (comment: Comment) => {
    if (!article) return;
    setDeleteCommentErrors(null);
    try {
      await commentsService.delete(comment.id, article.slug);
      setComments((prev) => prev.filter((c) => c !== comment));
    } catch (err: unknown) {
      setDeleteCommentErrors((err as Errors) ?? { errors: { error: ['Failed to delete comment'] } });
    }
  };

  // Action buttons used in both banner and article-actions sections
  const renderActions = () => {
    if (!article) return null;
    if (canModify) {
      return (
        <span>
          <Link className="btn btn-sm btn-outline-secondary" to={`/editor/${article.slug}`}>
            <i className="ion-edit"></i> Edit Article
          </Link>
          &nbsp;
          <button
            className={`btn btn-sm btn-outline-danger${isDeleting ? ' disabled' : ''}`}
            onClick={handleDeleteArticle}
            disabled={isDeleting}
          >
            <i className="ion-trash-a"></i> Delete Article
          </button>
        </span>
      );
    }
    return (
      <span>
        <FollowButton profile={article.author} onToggle={handleToggleFollowing} />
        &nbsp;
        <FavoriteButton article={article} onToggle={handleToggleFavorite}>
          {article.favorited ? 'Unfavorite' : 'Favorite'} Article{' '}
          <span className="counter">({article.favoritesCount})</span>
        </FavoriteButton>
      </span>
    );
  };

  return (
    <div className="article-page">
      {loadErrors && (
        <div className="container">
          <div className="row">
            <div className="col-md-12">
              <ListErrors errors={loadErrors} />
            </div>
          </div>
        </div>
      )}

      {article && (
        <>
          <div className="banner">
            <div className="container">
              <h1>{article.title}</h1>
              <ArticleMeta article={article}>{renderActions()}</ArticleMeta>
            </div>
          </div>

          <div className="container page">
            <div className="row article-content">
              <div className="col-md-12">
                <div dangerouslySetInnerHTML={{ __html: bodyHtml }} />
                <ul className="tag-list">
                  {article.tagList.map((tag) => (
                    <li key={tag} className="tag-default tag-pill tag-outline">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <hr />

            <div className="article-actions">
              <ArticleMeta article={article}>{renderActions()}</ArticleMeta>
            </div>

            <div className="row">
              <div className="col-xs-12 col-md-8 offset-md-2">
                {isAuthenticated ? (
                  <div>
                    <ListErrors errors={commentFormErrors} />
                    <form className="card comment-form" onSubmit={handleAddComment}>
                      <fieldset disabled={isSubmitting}>
                        <div className="card-block">
                          <textarea
                            className="form-control"
                            placeholder="Write a comment..."
                            rows={3}
                            value={commentBody}
                            onChange={(e) => setCommentBody(e.target.value)}
                          />
                        </div>
                        <div className="card-footer">
                          <img
                            src={defaultImage(currentUser?.image)}
                            className="comment-author-img"
                            alt={currentUser?.username}
                          />
                          <button className="btn btn-sm btn-primary" type="submit">
                            Post Comment
                          </button>
                        </div>
                      </fieldset>
                    </form>
                  </div>
                ) : (
                  <p>
                    <Link to="/login">Sign in</Link> or <Link to="/register">sign up</Link> to add
                    comments on this article.
                  </p>
                )}

                <ListErrors errors={deleteCommentErrors} />

                {comments.map((comment) => (
                  <ArticleComment
                    key={comment.id}
                    comment={comment}
                    onDelete={() => handleDeleteComment(comment)}
                  />
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
