import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { Article } from '../models/article.model';
import { articlesService } from '../services/articlesService';
import { useAuth } from '../../../core/auth/useAuth';

interface Props {
  article: Article;
  onToggle: (favorited: boolean) => void;
  children?: ReactNode;
  className?: string;
}

export default function FavoriteButton({ article, onToggle, children, className }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleClick = async () => {
    if (!isAuthenticated) {
      navigate('/register');
      return;
    }
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      if (!article.favorited) {
        await articlesService.favorite(article.slug);
        onToggle(true);
      } else {
        await articlesService.unfavorite(article.slug);
        onToggle(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <button
      className={`btn btn-sm${article.favorited ? ' btn-primary' : ' btn-outline-primary'}${isSubmitting ? ' disabled' : ''}${className ? ` ${className}` : ''}`}
      onClick={handleClick}
      disabled={isSubmitting}
    >
      <i className="ion-heart"></i> {children}
    </button>
  );
}
