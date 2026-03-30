import api from '../../../core/api/axios';
import type { Profile } from '../models/profile.model';

export const profileService = {
  get(username: string): Promise<Profile> {
    return api
      .get<{ profile: Profile }>(`/profiles/${username}`)
      .then((r) => r.data.profile);
  },

  follow(username: string): Promise<Profile> {
    return api
      .post<{ profile: Profile }>(`/profiles/${username}/follow`, {})
      .then((r) => r.data.profile);
  },

  unfollow(username: string): Promise<Profile> {
    return api
      .delete<{ profile: Profile }>(`/profiles/${username}/follow`)
      .then((r) => r.data.profile);
  },
};
