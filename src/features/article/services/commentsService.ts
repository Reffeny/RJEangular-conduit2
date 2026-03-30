import api from '../../../core/api/axios';
import type { Comment } from '../models/comment.model';

export const commentsService = {
  getAll(slug: string): Promise<Comment[]> {
    return api
      .get<{ comments: Comment[] }>(`/articles/${slug}/comments`)
      .then((r) => r.data.comments);
  },

  add(slug: string, body: string): Promise<Comment> {
    return api
      .post<{ comment: Comment }>(`/articles/${slug}/comments`, { comment: { body } })
      .then((r) => r.data.comment);
  },

  delete(commentId: string, slug: string): Promise<void> {
    return api.delete(`/articles/${slug}/comments/${commentId}`).then(() => undefined);
  },
};
