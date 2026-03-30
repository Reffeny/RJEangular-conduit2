import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { tagsService } from '../services/tagsService';
import type { ArticleListConfig } from '../models/articleListConfig.model';
import { useAuth } from '../../../core/auth/useAuth';
import ArticleList from '../components/ArticleList';

export default function HomePage() {
  const { isAuthenticated, authState } = useAuth();
  const { tag } = useParams<{ tag?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const feed = searchParams.get('feed');
  const pageParam = searchParams.get('page');
  const currentPage = pageParam ? parseInt(pageParam, 10) : 1;

  const [tags, setTags] = useState<string[]>([]);
  const [tagsLoaded, setTagsLoaded] = useState(false);

  useEffect(() => {
    tagsService.getAll().then((t) => {
      setTags(t);
      setTagsLoaded(true);
    });
  }, []);

  // Redirect feed=following to login if not authenticated (once auth is resolved)
  useEffect(() => {
    if (authState !== 'loading' && feed === 'following' && !isAuthenticated) {
      navigate('/login');
    }
  }, [authState, feed, isAuthenticated, navigate]);

  // Derive list config from URL
  let type: string;
  let filters: ArticleListConfig['filters'] = {};

  if (tag) {
    type = 'all';
    filters = { tag };
  } else if (feed === 'following') {
    type = 'feed';
  } else {
    type = 'all';
  }

  const listConfig: ArticleListConfig = { type, filters };
  const isFollowingFeed = type === 'feed';

  const handlePageChange = (page: number) => {
    const next: Record<string, string> = {};
    if (feed) next.feed = feed;
    if (page > 1) next.page = String(page);
    setSearchParams(next);
  };

  return (
    <div className="home-page">
      {!isAuthenticated && (
        <div className="banner">
          <div className="container">
            <h1 className="logo-font">
              <img src="/assets/conduit-logo.svg" alt="Conduit" className="banner-logo" />
            </h1>
            <p>
              This is the{' '}
              <a href="https://github.com/realworld-apps/angular-realworld-example-app">
                Angular frontend
              </a>{' '}
              demo from the{' '}
              <a href="https://github.com/realworld-apps/realworld">Realworld</a> project.
              <br />
              This demo is connected to a demo backend that enforces session isolation.
            </p>
          </div>
        </div>
      )}

      <div className="container page">
        <div className="row">
          <div className="col-md-9">
            <div className="feed-toggle">
              <ul className="nav nav-pills outline-active">
                {isAuthenticated && (
                  <li className="nav-item">
                    <NavLink
                      className={`nav-link${isFollowingFeed ? ' active' : ''}`}
                      to="/?feed=following"
                    >
                      Your Feed
                    </NavLink>
                  </li>
                )}
                <li className="nav-item">
                  <NavLink
                    className={`nav-link${!isFollowingFeed && !tag ? ' active' : ''}`}
                    to="/"
                  >
                    Global Feed
                  </NavLink>
                </li>
                {tag && (
                  <li className="nav-item">
                    <a className="nav-link active">
                      <i className="ion-pound"></i> {tag}
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <ArticleList
              config={listConfig}
              currentPage={currentPage}
              isFollowingFeed={isFollowingFeed}
              onPageChange={handlePageChange}
            />
          </div>

          <div className="col-md-3">
            <div className="sidebar">
              <p>Popular Tags</p>
              <div className="tag-list">
                {tags.map((t) => (
                  <Link key={t} className="tag-default tag-pill" to={`/tag/${t}`}>
                    {t}
                  </Link>
                ))}
              </div>
              {!tagsLoaded && <div>Loading tags...</div>}
              {tagsLoaded && tags.length === 0 && <div>No tags are here... yet.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
