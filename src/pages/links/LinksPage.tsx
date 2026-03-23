import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Button, Input, Card } from '../../components/UI';
import { Plus, Trash2, GripVertical, Save, Link as LinkIcon } from 'lucide-react';

interface NavLink {
  id: string;
  label: string;
  url: string;
  order: number;
}

export default function LinksPage({ type }: { type: 'header' | 'footer' }) {
  const [links, setLinks] = useState<NavLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const tableName = type === 'header' ? 'header_links' : 'footer_links';

  useEffect(() => {
    fetchLinks();
  }, [type]);

  async function fetchLinks() {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) {
        setLinks([
          { id: '1', label: 'Home', url: '/', order: 0 },
          { id: '2', label: 'Services', url: '/services', order: 1 },
          { id: '3', label: 'About', url: '/about', order: 2 },
        ]);
        return;
      }
      const { data, error } = await supabase.from(tableName).select('*').order('order', { ascending: true });
      if (error) throw error;
      setLinks(data && data.length > 0 ? data : [
        { id: '1', label: 'Home', url: '/', order: 0 },
        { id: '2', label: 'Services', url: '/services', order: 1 },
        { id: '3', label: 'About', url: '/about', order: 2 },
      ]);
    } catch (err) {
      console.error('Error fetching links:', err);
      setLinks([
        { id: '1', label: 'Home', url: '/', order: 0 },
        { id: '2', label: 'Services', url: '/services', order: 1 },
        { id: '3', label: 'About', url: '/about', order: 2 },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const addLink = () => {
    const newLink: NavLink = {
      id: Math.random().toString(36).substring(7),
      label: 'New Link',
      url: '#',
      order: links.length
    };
    setLinks([...links, newLink]);
  };

  const removeLink = (id: string) => {
    setLinks(links.filter(l => l.id !== id));
  };

  const updateLink = (id: string, field: keyof NavLink, value: string) => {
    setLinks(links.map(l => l.id === id ? { ...l, [field]: value } : l));
  };

  async function handleSave() {
    try {
      setSaving(true);
      if (!isSupabaseConfigured) {
        alert('Supabase not configured.');
        return;
      }
      // In a real app, we'd delete all and re-insert or use upsert
      const { error } = await supabase.from(tableName).upsert(links.map((l, i) => ({
        ...l,
        order: i,
        id: l.id.length > 10 ? undefined : l.id // Simple check for new vs old
      })));
      if (error) throw error;
      alert('Links saved successfully!');
    } catch (err) {
      console.error('Error saving links:', err);
      alert('Failed to save links. Table might not exist.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">{type === 'header' ? 'Header Navigation' : 'Footer Navigation'}</h2>
          <p className="text-zinc-500">Manage the links in your website's {type}.</p>
        </div>
        <Button onClick={handleSave} isLoading={saving}>
          <Save className="mr-2 h-4 w-4" />
          Save Links
        </Button>
      </div>

      <Card className="p-6">
        <div className="space-y-4">
          {links.map((link, index) => (
            <div key={link.id} className="flex items-center space-x-4 p-4 bg-zinc-50 rounded-xl border border-zinc-100 group">
              <div className="cursor-grab text-zinc-300 group-hover:text-zinc-400">
                <GripVertical className="h-5 w-5" />
              </div>
              <div className="flex-1 grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Label</label>
                  <Input 
                    value={link.label} 
                    onChange={(e) => updateLink(link.id, 'label', e.target.value)}
                    placeholder="e.g. Home"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">URL / Path</label>
                  <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
                    <Input 
                      value={link.url} 
                      onChange={(e) => updateLink(link.id, 'url', e.target.value)}
                      placeholder="e.g. /about"
                      className="pl-8"
                    />
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => removeLink(link.id)} className="mt-4">
                <Trash2 className="h-4 w-4 text-red-400 group-hover:text-red-500" />
              </Button>
            </div>
          ))}

          <Button variant="outline" className="w-full border-dashed border-2" onClick={addLink}>
            <Plus className="mr-2 h-4 w-4" />
            Add New Link
          </Button>
        </div>
      </Card>
    </div>
  );
}
