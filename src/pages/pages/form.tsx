import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Eye } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Button, Input, Textarea, Card } from '../../components/UI';

export default function PageForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    status: 'draft' as 'draft' | 'published',
    meta_description: '',
  });

  useEffect(() => {
    if (isEditing) {
      fetchPage();
    }
  }, [id]);

  async function fetchPage() {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) throw new Error('Supabase not configured');
      const { data, error } = await supabase
        .from('pages')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      if (data) setFormData(data);
    } catch (err) {
      console.error('Error fetching page:', err);
      // Mock data for demo if fetch fails
      setFormData({
        title: 'Sample Page',
        slug: 'sample-page',
        content: 'This is sample content for the page editor.',
        status: 'draft',
        meta_description: 'Sample meta description',
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      setSaving(true);
      if (!isSupabaseConfigured) {
        alert('Supabase not configured. Changes will not be saved.');
        navigate('/pages');
        return;
      }
      const dataToSave = {
        ...formData,
        updated_at: new Date().toISOString(),
      };

      let error;
      if (isEditing) {
        ({ error } = await supabase.from('pages').update(dataToSave).eq('id', id));
      } else {
        ({ error } = await supabase.from('pages').insert([dataToSave]));
      }

      if (error) throw error;
      navigate('/pages');
    } catch (err) {
      console.error('Error saving page:', err);
      alert('Failed to save page. Ensure the "pages" table exists in Supabase.');
      // Navigate anyway for demo purposes
      navigate('/pages');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="animate-pulse space-y-4"><div className="h-8 bg-zinc-100 rounded w-1/4"></div><div className="h-64 bg-zinc-100 rounded"></div></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/pages')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-2xl font-bold text-zinc-900">
            {isEditing ? 'Edit Page' : 'New Page'}
          </h2>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Eye className="mr-2 h-4 w-4" />
            Preview
          </Button>
          <Button onClick={handleSubmit} isLoading={saving}>
            <Save className="mr-2 h-4 w-4" />
            Save Page
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Page Title</label>
              <Input 
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value, slug: e.target.value.toLowerCase().replace(/ /g, '-') })}
                placeholder="e.g. About Us"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Content</label>
              <Textarea 
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Write your page content here..."
                className="min-h-[400px]"
                required
              />
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="font-bold text-zinc-900">SEO Settings</h3>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Meta Description</label>
              <Textarea 
                value={formData.meta_description}
                onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                placeholder="Brief description for search engines..."
                className="min-h-[80px]"
              />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <h3 className="font-bold text-zinc-900">Publishing</h3>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Status</label>
              <select 
                className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as 'draft' | 'published' })}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">URL Slug</label>
              <div className="flex items-center">
                <span className="px-3 py-2 bg-zinc-50 border border-r-0 border-zinc-200 rounded-l-lg text-zinc-500 text-sm">/</span>
                <Input 
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="rounded-l-none"
                  required
                />
              </div>
            </div>
          </Card>
        </div>
      </form>
    </div>
  );
}
