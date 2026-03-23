import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Button, Card, Badge } from '../../components/UI';
import { Mail, Clock, Trash2, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

interface Contact {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
  status: 'new' | 'read' | 'replied';
}

const mockContacts: Contact[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice@example.com', message: 'I would like to inquire about your services.', created_at: new Date().toISOString(), status: 'new' },
  { id: '2', name: 'Bob Smith', email: 'bob@example.com', message: 'Great website! How can I join your team?', created_at: new Date().toISOString(), status: 'read' },
];

export default function ContactsList() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContacts();
  }, []);

  async function fetchContacts() {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) {
        setContacts(mockContacts);
        return;
      }
      const { data, error } = await supabase.from('contact_submissions').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setContacts(data && data.length > 0 ? data : mockContacts);
    } catch (err) {
      console.error('Error fetching contacts:', err);
      setContacts(mockContacts);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900">Contact Submissions</h2>
        <p className="text-zinc-500">Manage inquiries from your website visitors.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {contacts.map((contact) => (
          <Card key={contact.id} className="p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center flex-shrink-0">
                  <Mail className="h-5 w-5 text-zinc-400" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-bold text-zinc-900">{contact.name}</h3>
                    <Badge variant={contact.status === 'new' ? 'danger' : contact.status === 'read' ? 'warning' : 'success'}>
                      {contact.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-zinc-500">{contact.email}</p>
                  <p className="mt-3 text-sm text-zinc-700 bg-zinc-50 p-3 rounded-lg border border-zinc-100 italic">
                    "{contact.message}"
                  </p>
                  <div className="mt-4 flex items-center text-xs text-zinc-400">
                    <Clock className="mr-1 h-3 w-3" />
                    {format(new Date(contact.created_at), 'MMM d, yyyy h:mm a')}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2 self-end md:self-start">
                <Button variant="outline" size="sm">
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Mark as Read
                </Button>
                <Button variant="ghost" size="icon">
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
