import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Button, Input, Card, Textarea } from '../../components/UI';
import { Plus, Trash2, MessageSquare, Star, User } from 'lucide-react';

interface Testimonial {
  id: string;
  author_name: string;
  author_role: string;
  content: string;
  rating: number;
  avatar_url?: string;
}

const mockTestimonials: Testimonial[] = [
  { id: '1', author_name: 'Sarah Connor', author_role: 'CEO, TechFlow', content: 'The best CMS experience we have ever had. Highly recommended!', rating: 5 },
  { id: '2', author_name: 'Mark Zuckerberg', author_role: 'Founder, SocialNet', content: 'Incredible speed and flexibility. Perfect for our needs.', rating: 5 },
];

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newTestimonial, setNewTestimonial] = useState<Partial<Testimonial>>({
    author_name: '',
    author_role: '',
    content: '',
    rating: 5
  });

  useEffect(() => {
    fetchTestimonials();
  }, []);

  async function fetchTestimonials() {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) {
        setTestimonials(mockTestimonials);
        return;
      }
      const { data, error } = await supabase.from('testimonials').select('*');
      if (error) throw error;
      setTestimonials(data && data.length > 0 ? data : mockTestimonials);
    } catch (err) {
      console.error('Error fetching testimonials:', err);
      setTestimonials(mockTestimonials);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd() {
    try {
      if (!isSupabaseConfigured) {
        alert('Supabase not configured.');
        setTestimonials([...testimonials, { ...newTestimonial, id: Math.random().toString() } as Testimonial]);
        setIsAdding(false);
        return;
      }
      const { error } = await supabase.from('testimonials').insert([newTestimonial]);
      if (error) throw error;
      fetchTestimonials();
      setIsAdding(false);
      setNewTestimonial({ author_name: '', author_role: '', content: '', rating: 5 });
    } catch (err) {
      console.error('Error adding testimonial:', err);
      alert('Failed to add testimonial.');
      // Mock add for demo
      setTestimonials([...testimonials, { ...newTestimonial, id: Math.random().toString() } as Testimonial]);
      setIsAdding(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Testimonials</h2>
          <p className="text-zinc-500">Manage what your clients are saying about you.</p>
        </div>
        <Button onClick={() => setIsAdding(true)}><Plus className="mr-2 h-4 w-4" /> Add Testimonial</Button>
      </div>

      {isAdding && (
        <Card className="p-6 space-y-4 border-zinc-900 ring-1 ring-zinc-900">
          <h3 className="font-bold text-zinc-900">Add New Testimonial</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Author Name</label>
              <Input value={newTestimonial.author_name} onChange={(e) => setNewTestimonial({ ...newTestimonial, author_name: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Author Role</label>
              <Input value={newTestimonial.author_role} onChange={(e) => setNewTestimonial({ ...newTestimonial, author_role: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Content</label>
            <Textarea value={newTestimonial.content} onChange={(e) => setNewTestimonial({ ...newTestimonial, content: e.target.value })} />
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsAdding(false)}>Cancel</Button>
            <Button onClick={handleAdd}>Save Testimonial</Button>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {testimonials.map((t) => (
          <Card key={t.id} className="p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-1 mb-4">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-zinc-600 italic mb-6">"{t.content}"</p>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center">
                  <User className="h-5 w-5 text-zinc-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">{t.author_name}</h4>
                  <p className="text-xs text-zinc-500">{t.author_role}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon">
                <Trash2 className="h-4 w-4 text-red-400" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
