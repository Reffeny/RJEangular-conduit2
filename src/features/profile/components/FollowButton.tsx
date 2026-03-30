import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Profile } from '../models/profile.model';
import { profileService } from '../services/profileService';
import { useAuth } from '../../../core/auth/useAuth';

interface Props {
  profile: Profile;
  onToggle: (profile: Profile) => void;
}

export default function FollowButton({ profile, onToggle }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleClick = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const updated = profile.following
        ? await profileService.unfollow(profile.username)
        : await profileService.follow(profile.username);
      onToggle(updated);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <button
      className={`btn btn-sm action-btn${profile.following ? ' btn-secondary' : ' btn-outline-secondary'}${isSubmitting ? ' disabled' : ''}`}
      onClick={handleClick}
      disabled={isSubmitting}
    >
      <i className="ion-plus-round"></i>
      &nbsp;
      {profile.following ? 'Unfollow' : 'Follow'} {profile.username}
    </button>
  );
}
