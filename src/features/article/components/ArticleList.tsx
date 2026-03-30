import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ArticleListConfig } from '../models/articleListConfig.model';
import type { Article } from '../models/article.model';
import { articlesService } from '../services/articlesService';
import ArticlePreview from './ArticlePreview';

const LIMIT = 10;

interface Props {
  config: ArticleListConfig;
  currentPage: number;
  isFollowingFeed: boolean;
  onPageChange: (page: number) => void;
}

type LoadState = 'loading' | 'loaded';

export default function ArticleList({ config, currentPage, isFollowingFeed, onPageChange }: Props) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [totalPages, setTotalPages] = useState<number[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('loading');

  useEffect(() => {
    let cancelled = false;
    setLoadState('loading');
    setArticles([]);

    const query: ArticleListConfig = {
      ...config,
      filters: {
        ...config.filters,
        limit: LIMIT,
        offset: LIMIT * (currentPage - 1),
      },
    };

    articlesService.query(query).then((data) => {
      if (cancelled) return;
      setArticles(data.articles);
      setTotalPages(
        Array.from({ length: Math.ceil(data.articlesCount / LIMIT) }, (_, i) => i + 1),
      );
      setLoadState('loaded');
    });

    return () => {
      cancelled = true;
    };
  }, [config, currentPage]);

  if (loadState === 'loading') {
    return <div className="article-preview">Loading articles...</div>;
  }

  return (
    <>
      {articles.length === 0 ? (
        <div className="article-preview empty-feed-message">
          {isFollowingFeed ? (
            <>
              Your feed is empty. Follow some users to see their articles here, or check out the{' '}
              <Link to="/">Global Feed</Link>!
            </>
          ) : (
            'No articles are here... yet.'
          )}
        </div>
      ) : (
        articles.map((article) => <ArticlePreview key={article.slug} article={article} />)
      )}

      <nav>
        <ul className="pagination">
          {totalPages.map((pageNumber) => (
            <li key={pageNumber} className={`page-item${pageNumber === currentPage ? ' active' : ''}`}>
              <button className="page-link" style={{ cursor: 'pointer' }} onClick={() => onPageChange(pageNumber)}>
                {pageNumber}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
