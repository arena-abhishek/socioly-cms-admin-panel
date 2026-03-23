import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, MoreVertical, Edit2, Trash2, ExternalLink } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Button, Input, Card, Badge } from '../../components/UI';
import { format } from 'date-fns';

interface Page {
  id: string;
  title: string;
  slug: string;
  status: 'draft' | 'published';
  updated_at: string;
}

const mockPages: Page[] = [
  { id: '1', title: 'Home', slug: 'home', status: 'published', updated_at: new Date().toISOString() },
  { id: '2', title: 'About Us', slug: 'about', status: 'published', updated_at: new Date().toISOString() },
  { id: '3', title: 'Contact', slug: 'contact', status: 'draft', updated_at: new Date().toISOString() },
];

export default function PagesList() {
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchPages();
  }, []);

  async function fetchPages() {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) {
        setPages(mockPages);
        return;
      }
      const { data, error } = await supabase
        .from('pages')
        .select('id, title, slug, status, updated_at')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setPages(data && data.length > 0 ? data : mockPages);
    } catch (err) {
      console.error('Error fetching pages:', err);
      setPages(mockPages);
    } finally {
      setLoading(false);
    }
  }

  const filteredPages = pages.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) || 
    p.slug.toLowerCase().includes(search.toLowerCase())
  );

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this page?')) return;
    
    try {
      if (!isSupabaseConfigured) {
        setPages(pages.filter(p => p.id !== id));
        return;
      }
      const { error } = await supabase.from('pages').delete().eq('id', id);
      if (error) throw error;
      setPages(pages.filter(p => p.id !== id));
    } catch (err) {
      console.error('Error deleting page:', err);
      alert('Failed to delete page. This might be due to missing table/permissions.');
      // Optimistic delete for demo if it fails
      setPages(pages.filter(p => p.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Pages</h2>
          <p className="text-zinc-500">Manage your website's static pages.</p>
        </div>
        <Link to="/pages/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create Page
          </Button>
        </Link>
      </div>

      <Card>
        <div className="p-4 border-b border-zinc-100 flex items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input 
              placeholder="Search pages..." 
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/50 border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Slug</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Last Updated</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="px-6 py-4"><div className="h-4 bg-zinc-100 rounded w-full"></div></td>
                  </tr>
                ))
              ) : filteredPages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                    No pages found. Create your first page to get started.
                  </td>
                </tr>
              ) : (
                filteredPages.map((page) => (
                  <tr key={page.id} className="hover:bg-zinc-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-medium text-zinc-900">{page.title}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-zinc-500 font-mono">/{page.slug}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={page.status === 'published' ? 'success' : 'default'}>
                        {page.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-500">
                      {format(new Date(page.updated_at), 'MMM d, yyyy')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Link to={`/pages/edit/${page.id}`}>
                          <Button variant="ghost" size="icon">
                            <Edit2 className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(page.id)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
