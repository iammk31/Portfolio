import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { DashboardOverview } from './modules/DashboardOverview';
import {
  ProfileManagementModule,
  AboutManagementModule,
  EducationManagementModule,
  SocialManagementModule,
  ResumeManagementModule,
  AdminAccountModule,
} from './modules/ProfileAndAboutModules';
import {
  SkillsManagementModule,
  ExperienceManagementModule,
  CertificationsManagementModule,
  AchievementsManagementModule,
} from './modules/SkillsAndExperienceModules';
import {
  ProjectsManagementModule,
  ProjectCategoriesModule,
  ArchitectureDiagramsModule,
} from './modules/ProjectsAndDiagramsModules';
import {
  CurrentlyWorkingModule,
  LearningJourneyModule,
  DevelopmentTimelineModule,
  ContactInquiriesModule,
  MediaLibraryModule,
} from './modules/GrowthAndContactModules';
import {
  SeoManagementModule,
  AppearanceModule,
  NavigationManagementModule,
  GeneralSettingsModule,
} from './modules/SiteConfigModules';

export function AdminDashboardPage() {
  const { isAuthenticated, loading } = useAuth();
  const [activeModule, setActiveModule] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center text-slate-400 font-mono text-sm">
        Verifying Admin session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardOverview onNavigate={setActiveModule} />;
      case 'profile':
        return <ProfileManagementModule />;
      case 'about':
        return <AboutManagementModule />;
      case 'skills':
        return <SkillsManagementModule />;
      case 'experience':
        return <ExperienceManagementModule />;
      case 'projects':
        return <ProjectsManagementModule />;
      case 'project-categories':
        return <ProjectCategoriesModule />;
      case 'diagrams':
        return <ArchitectureDiagramsModule />;
      case 'education':
        return <EducationManagementModule />;
      case 'currently-working':
        return <CurrentlyWorkingModule />;
      case 'learning':
        return <LearningJourneyModule />;
      case 'timeline':
        return <DevelopmentTimelineModule />;
      case 'certifications':
        return <CertificationsManagementModule />;
      case 'achievements':
        return <AchievementsManagementModule />;
      case 'resumes':
        return <ResumeManagementModule />;
      case 'socials':
        return <SocialManagementModule />;
      case 'inquiries':
        return <ContactInquiriesModule />;
      case 'media':
        return <MediaLibraryModule />;
      case 'seo':
        return <SeoManagementModule />;
      case 'appearance':
        return <AppearanceModule />;
      case 'navigation':
        return <NavigationManagementModule />;
      case 'settings':
        return <GeneralSettingsModule />;
      case 'account':
        return <AdminAccountModule />;
      default:
        return <DashboardOverview onNavigate={setActiveModule} />;
    }
  };

  return (
    <AdminLayout activeModule={activeModule} onSelectModule={setActiveModule}>
      {renderModule()}
    </AdminLayout>
  );
}
