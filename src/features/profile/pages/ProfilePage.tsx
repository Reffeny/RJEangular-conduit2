import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useParams, useLocation } from 'react-router-dom';
import type { Profile } from '../models/profile.model';
import type { Errors } from '../../../core/models/errors.model';
import type { ArticleListConfig } from '../../article/models/articleListConfig.model';
import { profileService } from '../services/profileService';
import { useAuth } from '../../../core/auth/useAuth';
import FollowButton from '../components/FollowButton';
import ArticleList from '../../article/components/ArticleList';
import ListErrors from '../../../shared/components/ListErrors';
import { defaultImage } from '../../../shared/utils/defaultImage';

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { pathname } = useLocation();
  const { currentUser } = useAuth();

  const isFavorites = pathname.endsWith('/favorites');

  const [profile, setProfile] = useState<Profile | null>(null);
  const [errors, setErrors] = useState<Errors | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const cancelled = useRef(false);

  useEffect(() => {
    if (!username) return;
    cancelled.current = false;
    setProfile(null);
    setErrors(null);
    setCurrentPage(1);

    profileService.get(username).then(
      (p) => { if (!cancelled.current) setProfile(p); },
      (err) => {
        if (!cancelled.current)
          setErrors(err?.errors ? err : { errors: { error: ['Failed to load profile'] } });
      },
    );

    return () => { cancelled.current = true; };
  }, [username]);

  // Reset page when tab changes
  useEffect(() => { setCurrentPage(1); }, [isFavorites]);

  const isUser = profile?.username === currentUser?.username;

  const listConfig: ArticleListConfig | null = profile
    ? isFavorites
      ? { type: 'all', filters: { favorited: profile.username } }
      : { type: 'all', filters: { author: profile.username } }
    : null;

  return (
    <div className="profile-page">
      {errors && (
        <div className="container">
          <div className="row">
            <div className="col-xs-12 col-md-10 offset-md-1">
              <ListErrors errors={errors} />
            </div>
          </div>
        </div>
      )}

      {profile && (
        <>
          <div className="user-info">
            <div className="container">
              <div className="row">
                <div className="col-xs-12 col-md-10 offset-md-1">
                  <img src={defaultImage(profile.image)} className="user-img" alt={profile.username} />
                  <h4>{profile.username}</h4>
                  <p>{profile.bio ?? ''}</p>
                  {isUser ? (
                    <Link to="/settings" className="btn btn-sm btn-outline-secondary action-btn">
                      <i className="ion-gear-a"></i> Edit Profile Settings
                    </Link>
                  ) : (
                    <FollowButton profile={profile} onToggle={setProfile} />
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="container">
            <div className="row">
              <div className="col-xs-12 col-md-10 offset-md-1">
                <div className="articles-toggle">
                  <ul className="nav nav-pills outline-active">
                    <li className="nav-item">
                      <NavLink
                        className="nav-link"
                        to={`/profile/${profile.username}`}
                        end
                      >
                        My Posts
                      </NavLink>
                    </li>
                    <li className="nav-item">
                      <NavLink
                        className="nav-link"
                        to={`/profile/${profile.username}/favorites`}
                        end
                      >
                        Favorited Posts
                      </NavLink>
                    </li>
                  </ul>
                </div>

                {listConfig && (
                  <ArticleList
                    config={listConfig}
                    currentPage={currentPage}
                    isFollowingFeed={false}
                    onPageChange={setCurrentPage}
                  />
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
