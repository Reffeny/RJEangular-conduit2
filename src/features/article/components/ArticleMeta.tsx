import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Article } from '../models/article.model';
import { defaultImage } from '../../../shared/utils/defaultImage';

interface Props {
  article: Article;
  children?: ReactNode;
}

export default function ArticleMeta({ article, children }: Props) {
  const date = new Date(article.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="article-meta">
      <Link to={`/profile/${article.author.username}`}>
        <img src={defaultImage(article.author.image)} alt={article.author.username} />
      </Link>

      <div className="info">
        <Link className="author" to={`/profile/${article.author.username}`}>
          {article.author.username}
        </Link>
        <span className="date">{date}</span>
      </div>

      {children}
    </div>
  );
}
