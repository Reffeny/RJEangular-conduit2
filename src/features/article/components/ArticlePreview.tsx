import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Article } from '../models/article.model';
import ArticleMeta from './ArticleMeta';
import FavoriteButton from './FavoriteButton';

interface Props {
  article: Article;
}

export default function ArticlePreview({ article: initial }: Props) {
  const [article, setArticle] = useState(initial);

  const handleToggle = (favorited: boolean) => {
    setArticle((prev) => ({
      ...prev,
      favorited,
      favoritesCount: favorited ? prev.favoritesCount + 1 : prev.favoritesCount - 1,
    }));
  };

  return (
    <div className="article-preview">
      <ArticleMeta article={article}>
        <FavoriteButton article={article} onToggle={handleToggle} className="pull-xs-right">
          {article.favoritesCount}
        </FavoriteButton>
      </ArticleMeta>

      <Link to={`/article/${article.slug}`} className="preview-link">
        <h1>{article.title}</h1>
        <p>{article.description}</p>
        <span>Read more...</span>
        <ul className="tag-list">
          {article.tagList.map((tag) => (
            <li key={tag} className="tag-default tag-pill tag-outline">
              {tag}
            </li>
          ))}
        </ul>
      </Link>
    </div>
  );
}
