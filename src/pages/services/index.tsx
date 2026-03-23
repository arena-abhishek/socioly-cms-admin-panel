import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit2, Trash2, Briefcase } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Button, Input, Card, Badge } from '../../components/UI';

interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  status: 'active' | 'inactive';
}

const mockServices: Service[] = [
  { id: '1', title: 'Web Development', description: 'Custom web applications built with modern tech.', icon: 'code', status: 'active' },
  { id: '2', title: 'UI/UX Design', description: 'Beautiful and intuitive user interfaces.', icon: 'layout', status: 'active' },
  { id: '3', title: 'Mobile Apps', description: 'Native and cross-platform mobile solutions.', icon: 'smartphone', status: 'inactive' },
];

export default function ServicesList() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchServices();
  }, []);

  async function fetchServices() {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) {
        setServices(mockServices);
        return;
      }
      const { data, error } = await supabase.from('services').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setServices(data && data.length > 0 ? data : mockServices);
    } catch (err) {
      console.error('Error fetching services:', err);
      setServices(mockServices);
    } finally {
      setLoading(false);
    }
  }

  const filtered = services.filter(s => s.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Services</h2>
          <p className="text-zinc-500">Manage the services you offer.</p>
        </div>
        <Link to="/services/new">
          <Button><Plus className="mr-2 h-4 w-4" /> Add Service</Button>
        </Link>
      </div>

      <Card>
        <div className="p-4 border-b border-zinc-100">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input placeholder="Search services..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase">Service</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.map((service) => (
                <tr key={service.id} className="hover:bg-zinc-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-zinc-900">{service.title}</div>
                    <div className="text-sm text-zinc-500 truncate max-w-xs">{service.description}</div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={service.status === 'active' ? 'success' : 'default'}>{service.status}</Badge>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Link to={`/services/edit/${service.id}`}><Button variant="ghost" size="icon"><Edit2 className="h-4 w-4" /></Button></Link>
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
