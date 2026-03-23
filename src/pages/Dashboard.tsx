import React from 'react';
import { 
  Users, 
  FileText, 
  Briefcase, 
  Rss, 
  ArrowUpRight, 
  ArrowDownRight,
  Clock,
  Image as ImageIcon
} from 'lucide-react';
import { Card } from '../components/UI';
import { cn } from '../lib/utils';

const stats = [
  { name: 'Total Pages', value: '12', change: '+2', trend: 'up', icon: FileText },
  { name: 'Active Services', value: '8', change: '0', trend: 'neutral', icon: Briefcase },
  { name: 'Blog Posts', value: '24', change: '+5', trend: 'up', icon: Rss },
  { name: 'Contacts', value: '156', change: '-12', trend: 'down', icon: Users },
];

const recentActivity = [
  { id: 1, user: 'Admin', action: 'Updated homepage', time: '2 hours ago', type: 'page' },
  { id: 2, user: 'Admin', action: 'Published new blog post', time: '5 hours ago', type: 'blog' },
  { id: 3, user: 'System', action: 'New contact submission', time: 'Yesterday', type: 'contact' },
  { id: 4, user: 'Admin', action: 'Changed theme colors', time: '2 days ago', type: 'theme' },
];

export default function Dashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900">Welcome back, Admin</h2>
        <p className="text-zinc-500">Here's what's happening with your CMS today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.name} className="p-6">
            <div className="flex items-center justify-between">
              <div className="p-2 bg-zinc-50 rounded-lg">
                <stat.icon className="h-5 w-5 text-zinc-600" />
              </div>
              <div className={cn(
                "flex items-center text-xs font-medium",
                stat.trend === 'up' ? "text-emerald-600" : stat.trend === 'down' ? "text-red-600" : "text-zinc-400"
              )}>
                {stat.change}
                {stat.trend === 'up' ? <ArrowUpRight className="ml-1 h-3 w-3" /> : stat.trend === 'down' ? <ArrowDownRight className="ml-1 h-3 w-3" /> : null}
              </div>
            </div>
            <div className="mt-4">
              <p className="text-sm text-zinc-500 font-medium">{stat.name}</p>
              <p className="text-3xl font-bold text-zinc-900">{stat.value}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2">
          <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
            <h3 className="font-bold text-zinc-900">Recent Activity</h3>
            <button className="text-xs font-medium text-zinc-500 hover:text-zinc-900 transition-colors">View all</button>
          </div>
          <div className="divide-y divide-zinc-100">
            {recentActivity.map((item) => (
              <div key={item.id} className="p-6 flex items-center justify-between hover:bg-zinc-50 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center">
                    <Clock className="h-5 w-5 text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-900">{item.action}</p>
                    <p className="text-xs text-zinc-500">by {item.user}</p>
                  </div>
                </div>
                <span className="text-xs text-zinc-400">{item.time}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="p-6 border-b border-zinc-100">
            <h3 className="font-bold text-zinc-900">Quick Actions</h3>
          </div>
          <div className="p-6 space-y-3">
            <button className="w-full flex items-center justify-between p-3 rounded-xl border border-zinc-200 hover:border-zinc-900 hover:bg-zinc-50 transition-all group">
              <span className="text-sm font-medium text-zinc-600 group-hover:text-zinc-900">Create New Page</span>
              <FileText className="h-4 w-4 text-zinc-400 group-hover:text-zinc-900" />
            </button>
            <button className="w-full flex items-center justify-between p-3 rounded-xl border border-zinc-200 hover:border-zinc-900 hover:bg-zinc-50 transition-all group">
              <span className="text-sm font-medium text-zinc-600 group-hover:text-zinc-900">Write Blog Post</span>
              <Rss className="h-4 w-4 text-zinc-400 group-hover:text-zinc-900" />
            </button>
            <button className="w-full flex items-center justify-between p-3 rounded-xl border border-zinc-200 hover:border-zinc-900 hover:bg-zinc-50 transition-all group">
              <span className="text-sm font-medium text-zinc-600 group-hover:text-zinc-900">Upload Media</span>
              <ImageIcon className="h-4 w-4 text-zinc-400 group-hover:text-zinc-900" />
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
