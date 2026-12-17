import React from 'react';
import * as Icons from 'lucide-react';

export function IconResolver({ name, className = 'w-5 h-5', fallback = 'Code2' }) {
  const Component = Icons[name] || Icons[fallback] || Icons.Code2;
  return <Component className={className} />;
}

export const AVAILABLE_ICONS = [
  'Code2', 'Server', 'Database', 'Boxes', 'Network', 'Webhook', 'Zap', 'Cloud',
  'Container', 'GitBranch', 'Terminal', 'Cpu', 'Layers', 'Monitor', 'Route',
  'Atom', 'Braces', 'FileCode', 'Coffee', 'Leaf', 'HardDrive', 'Table',
  'Share2', 'ShieldCheck', 'ScanText', 'Sparkles', 'BookOpen', 'Wrench',
  'Github', 'Linkedin', 'Mail', 'Globe', 'Twitter', 'Youtube', 'FileText',
  'Award', 'Briefcase', 'GraduationCap', 'Rocket', 'Link',
];
