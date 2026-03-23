import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit2, Trash2, Rss } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Button, Input, Card, Badge } from '../../components/UI';
import { format } from 'date-fns';

interface Blog {
  id: string;
  title: string;
  author: string;
  category: string;
  published_at: string;
  status: 'published' | 'draft';
}

const mockBlogs: Blog[] = [
  { id: '1', title: 'The Future of Web Design', author: 'John Doe', category: 'Design', published_at: new Date().toISOString(), status: 'published' },
  { id: '2', title: 'Mastering React 19', author: 'Jane Smith', category: 'Development', published_at: new Date().toISOString(), status: 'published' },
  { id: '3', title: 'Supabase vs Firebase', author: 'John Doe', category: 'Backend', published_at: new Date().toISOString(), status: 'draft' },
];

export default function BlogsList() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchBlogs();
  }, []);

  async function fetchBlogs() {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) {
        setBlogs(mockBlogs);
        return;
      }
      const { data, error } = await supabase.from('blogs').select('*').order('published_at', { ascending: false });
      if (error) throw error;
      setBlogs(data && data.length > 0 ? data : mockBlogs);
    } catch (err) {
      console.error('Error fetching blogs:', err);
      setBlogs(mockBlogs);
    } finally {
      setLoading(false);
    }
  }

  const filtered = blogs.filter(b => b.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Blog Posts</h2>
          <p className="text-zinc-500">Share your thoughts and updates.</p>
        </div>
        <Link to="/blogs/new">
          <Button><Plus className="mr-2 h-4 w-4" /> New Post</Button>
        </Link>
      </div>

      <Card>
        <div className="p-4 border-b border-zinc-100">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input placeholder="Search posts..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase">Post Title</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase">Category</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.map((blog) => (
                <tr key={blog.id} className="hover:bg-zinc-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-zinc-900">{blog.title}</div>
                    <div className="text-xs text-zinc-400">by {blog.author}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-zinc-600">{blog.category}</span>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={blog.status === 'published' ? 'success' : 'default'}>{blog.status}</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-500">
                    {format(new Date(blog.published_at), 'MMM d, yyyy')}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Link to={`/blogs/edit/${blog.id}`}><Button variant="ghost" size="icon"><Edit2 className="h-4 w-4" /></Button></Link>
                    <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-red-500" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
