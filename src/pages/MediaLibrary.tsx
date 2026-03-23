import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Button, Card, Badge } from '../components/UI';
import { Upload, Trash2, Copy, Image as ImageIcon, Search, Filter } from 'lucide-react';

interface MediaFile {
  name: string;
  id: string;
  updated_at: string;
  metadata: {
    size: number;
    mimetype: string;
  };
  url?: string;
}

export default function MediaLibrary() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchFiles();
  }, []);

  async function fetchFiles() {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) throw new Error('Supabase not configured');
      const { data, error } = await supabase.storage.from('media').list('', {
        limit: 100,
        offset: 0,
        sortBy: { column: 'name', order: 'asc' },
      });

      if (error) throw error;

      const filesWithUrls = data.map(file => ({
        ...file,
        url: supabase.storage.from('media').getPublicUrl(file.name).data.publicUrl
      }));

      setFiles(filesWithUrls as any);
    } catch (err) {
      console.error('Error fetching files:', err);
      // Mock data for demo
      setFiles([
        { name: 'hero.jpg', id: '1', updated_at: new Date().toISOString(), metadata: { size: 1024 * 500, mimetype: 'image/jpeg' }, url: 'https://picsum.photos/seed/hero/800/600' },
        { name: 'logo.png', id: '2', updated_at: new Date().toISOString(), metadata: { size: 1024 * 50, mimetype: 'image/png' }, url: 'https://picsum.photos/seed/logo/200/200' },
        { name: 'about.webp', id: '3', updated_at: new Date().toISOString(), metadata: { size: 1024 * 300, mimetype: 'image/webp' }, url: 'https://picsum.photos/seed/about/800/600' },
      ] as any);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      if (!isSupabaseConfigured) {
        alert('Supabase not configured.');
        return;
      }
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error } = await supabase.storage.from('media').upload(filePath, file);

      if (error) throw error;
      fetchFiles();
    } catch (err) {
      console.error('Error uploading file:', err);
      alert('Failed to upload file. Ensure the "media" bucket exists and is public.');
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(name: string) {
    if (!confirm('Are you sure you want to delete this file?')) return;

    try {
      const { error } = await supabase.storage.from('media').remove([name]);
      if (error) throw error;
      setFiles(files.filter(f => f.name !== name));
    } catch (err) {
      console.error('Error deleting file:', err);
      alert('Failed to delete file.');
    }
  }

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    alert('URL copied to clipboard!');
  };

  const filteredFiles = files.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Media Library</h2>
          <p className="text-zinc-500">Upload and manage your website assets.</p>
        </div>
        <div className="relative">
          <input 
            type="file" 
            id="file-upload" 
            className="hidden" 
            onChange={handleUpload}
            accept="image/*"
          />
          <label htmlFor="file-upload">
            <Button as="span" isLoading={uploading} className="cursor-pointer">
              <Upload className="mr-2 h-4 w-4" />
              Upload Image
            </Button>
          </label>
        </div>
      </div>

      <Card>
        <div className="p-4 border-b border-zinc-100 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input 
              placeholder="Search files..." 
              className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-3 w-3" />
              All Types
            </Button>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="aspect-square bg-zinc-100 animate-pulse rounded-xl"></div>
              ))}
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mx-auto">
                <ImageIcon className="h-8 w-8 text-zinc-300" />
              </div>
              <p className="text-zinc-500">No media files found. Upload your first asset.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {filteredFiles.map((file) => (
                <div key={file.id} className="group relative aspect-square bg-zinc-50 rounded-xl border border-zinc-100 overflow-hidden hover:border-zinc-900 transition-all">
                  <img 
                    src={file.url} 
                    alt={file.name} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center space-y-2">
                    <div className="flex space-x-2">
                      <Button variant="secondary" size="icon" onClick={() => copyUrl(file.url || '')}>
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button variant="danger" size="icon" onClick={() => handleDelete(file.name)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-[10px] text-white font-medium px-2 text-center truncate w-full">
                      {file.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
