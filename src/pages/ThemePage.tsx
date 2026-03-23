import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Button, Input, Card } from '../components/UI';
import { Save, RefreshCw } from 'lucide-react';

interface ThemeSettings {
  id?: string;
  primary_color: string;
  secondary_color: string;
  font_family: string;
  button_radius: string;
  logo_url: string;
}

const defaultTheme: ThemeSettings = {
  primary_color: '#09090b',
  secondary_color: '#71717a',
  font_family: 'Inter',
  button_radius: '8px',
  logo_url: '',
};

export default function ThemePage() {
  const [settings, setSettings] = useState<ThemeSettings>(defaultTheme);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) return;
      const { data, error } = await supabase
        .from('theme_settings')
        .select('*')
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      if (data) setSettings(data);
    } catch (err) {
      console.error('Error fetching theme settings:', err);
      // Fallback to default
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    try {
      setSaving(true);
      if (!isSupabaseConfigured) {
        alert('Supabase not configured.');
        return;
      }
      const { error } = await supabase
        .from('theme_settings')
        .upsert({ ...settings, updated_at: new Date().toISOString() });

      if (error) throw error;
      alert('Theme settings saved successfully!');
    } catch (err) {
      console.error('Error saving theme settings:', err);
      alert('Failed to save theme settings. Ensure the "theme_settings" table exists.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="animate-pulse space-y-4"><div className="h-8 bg-zinc-100 rounded w-1/4"></div><div className="h-64 bg-zinc-100 rounded"></div></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Theme Settings</h2>
          <p className="text-zinc-500">Customize the look and feel of your website.</p>
        </div>
        <Button onClick={handleSave} isLoading={saving}>
          <Save className="mr-2 h-4 w-4" />
          Save Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <h3 className="font-bold text-zinc-900">Colors</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Primary Color</label>
                <div className="flex space-x-2">
                  <input 
                    type="color" 
                    value={settings.primary_color}
                    onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                    className="h-10 w-10 rounded border border-zinc-200 p-1 cursor-pointer"
                  />
                  <Input 
                    value={settings.primary_color}
                    onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Secondary Color</label>
                <div className="flex space-x-2">
                  <input 
                    type="color" 
                    value={settings.secondary_color}
                    onChange={(e) => setSettings({ ...settings, secondary_color: e.target.value })}
                    className="h-10 w-10 rounded border border-zinc-200 p-1 cursor-pointer"
                  />
                  <Input 
                    value={settings.secondary_color}
                    onChange={(e) => setSettings({ ...settings, secondary_color: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="font-bold text-zinc-900">Typography & UI</h3>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Font Family</label>
              <select 
                className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900"
                value={settings.font_family}
                onChange={(e) => setSettings({ ...settings, font_family: e.target.value })}
              >
                <option value="Inter">Inter (Sans-serif)</option>
                <option value="Playfair Display">Playfair Display (Serif)</option>
                <option value="JetBrains Mono">JetBrains Mono (Monospace)</option>
                <option value="system-ui">System Default</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Button Radius</label>
              <select 
                className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900"
                value={settings.button_radius}
                onChange={(e) => setSettings({ ...settings, button_radius: e.target.value })}
              >
                <option value="0px">Sharp (0px)</option>
                <option value="4px">Slightly Rounded (4px)</option>
                <option value="8px">Modern (8px)</option>
                <option value="12px">Soft (12px)</option>
                <option value="9999px">Pill (Full)</option>
              </select>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <h3 className="font-bold text-zinc-900">Preview</h3>
            <div className="p-8 border border-zinc-100 rounded-xl space-y-6 bg-white shadow-inner">
              <div className="flex items-center justify-between">
                <div className="h-6 w-24 bg-zinc-100 rounded"></div>
                <div className="flex space-x-2">
                  <div className="h-2 w-8 bg-zinc-100 rounded"></div>
                  <div className="h-2 w-8 bg-zinc-100 rounded"></div>
                </div>
              </div>
              <div className="space-y-2">
                <h4 style={{ color: settings.primary_color, fontFamily: settings.font_family }} className="text-xl font-bold">
                  Heading Preview
                </h4>
                <p style={{ color: settings.secondary_color, fontFamily: settings.font_family }} className="text-sm">
                  This is how your body text will look with the selected font and secondary color.
                </p>
              </div>
              <button 
                style={{ 
                  backgroundColor: settings.primary_color, 
                  borderRadius: settings.button_radius,
                  fontFamily: settings.font_family
                }}
                className="px-4 py-2 text-white text-sm font-medium shadow-sm"
              >
                Sample Button
              </button>
            </div>
            <div className="flex items-center justify-center pt-4">
              <Button variant="ghost" size="sm" onClick={() => setSettings(defaultTheme)}>
                <RefreshCw className="mr-2 h-3 w-3" />
                Reset to Defaults
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
