import api from '../../../core/api/axios';
import type { Article } from '../models/article.model';
import type { ArticleListConfig } from '../models/articleListConfig.model';

export const articlesService = {
  query(config: ArticleListConfig): Promise<{ articles: Article[]; articlesCount: number }> {
    const params: Record<string, string | number> = {};
    Object.entries(config.filters).forEach(([key, value]) => {
      if (value !== undefined) params[key] = value;
    });
    const url = '/articles' + (config.type === 'feed' ? '/feed' : '');
    return api.get(url, { params }).then((r) => r.data);
  },

  get(slug: string): Promise<Article> {
    return api.get<{ article: Article }>(`/articles/${slug}`).then((r) => r.data.article);
  },

  create(article: Partial<Article>): Promise<Article> {
    return api.post<{ article: Article }>('/articles/', { article }).then((r) => r.data.article);
  },

  update(article: Partial<Article>): Promise<Article> {
    return api
      .put<{ article: Article }>(`/articles/${article.slug}`, { article })
      .then((r) => r.data.article);
  },

  delete(slug: string): Promise<void> {
    return api.delete(`/articles/${slug}`).then(() => undefined);
  },

  favorite(slug: string): Promise<Article> {
    return api
      .post<{ article: Article }>(`/articles/${slug}/favorite`, {})
      .then((r) => r.data.article);
  },

  unfavorite(slug: string): Promise<void> {
    return api.delete(`/articles/${slug}/favorite`).then(() => undefined);
  },
};
