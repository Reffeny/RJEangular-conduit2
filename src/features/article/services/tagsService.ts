import api from '../../../core/api/axios';

export const tagsService = {
  getAll(): Promise<string[]> {
    return api.get<{ tags: string[] }>('/tags').then((r) => r.data.tags);
  },
};
