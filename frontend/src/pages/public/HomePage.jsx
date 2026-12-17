import React, { useEffect, useRef } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { portfolioApi } from '../../api/portfolioApi';
import { Navbar } from '../../components/public/Navbar';
import { Footer } from '../../components/public/Footer';
import { HeroSection } from '../../components/public/HeroSection';
import { AboutSection } from '../../components/public/AboutSection';
import { SkillsSection } from '../../components/public/SkillsSection';
import { ExperienceSection } from '../../components/public/ExperienceSection';
import { ProjectsSection } from '../../components/public/ProjectsSection';
import { CurrentlyWorkingSection } from '../../components/public/CurrentlyWorkingSection';
import { LearningSection } from '../../components/public/LearningSection';
import { TimelineSection } from '../../components/public/TimelineSection';
import { CertificationsSection } from '../../components/public/CertificationsSection';
import { ContactSection } from '../../components/public/ContactSection';

function getSessionId() {
  let id = sessionStorage.getItem('mk_session_id');
  if (!id) {
    id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem('mk_session_id', id);
  }
  return id;
}

export function HomePage() {
  const { data, loading, error, previewMode, reload } = usePortfolio();
  const trackedRef = useRef(false);

  useEffect(() => {
    if (!trackedRef.current && !previewMode) {
      trackedRef.current = true;
      const isMobile = window.innerWidth < 768;
      portfolioApi.trackAnalytics({
        event_type: 'page_view',
        path: '/',
        device_type: isMobile ? 'mobile' : 'desktop',
        session_id: getSessionId(),
        referrer: document.referrer || null,
      });
    }
  }, [previewMode]);

  useEffect(() => {
    const homeSeo = (data?.seo || []).find((s) => s.page_key === 'home');
    if (homeSeo) {
      document.title = homeSeo.meta_title;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', homeSeo.meta_description);
    }
  }, [data?.seo]);

  if (loading) {
    return (
      <div className="min-h-screen bg-obsidian flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
        <p className="text-sm font-mono text-slate-400">Loading portfolio architecture...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-obsidian flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold text-white">Unable to Load Portfolio</h1>
        <p className="text-slate-400 mt-2 max-w-md">{error || 'Backend services may still be starting up.'}</p>
        <button
          onClick={() => reload(previewMode)}
          className="mt-5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  if (data.settings?.maintenance_mode && !previewMode) {
    return (
      <div className="min-h-screen bg-obsidian flex flex-col items-center justify-center p-6 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Portfolio Maintenance</h1>
        <p className="text-slate-400 mt-2 max-w-md">
          This portfolio is currently undergoing scheduled updates. Please check back shortly.
        </p>
      </div>
    );
  }

  const orderedSections = (data.sections || []).filter((s) => previewMode || s.is_enabled);
  const verifiedStats = {
    projectsCount: (data.projects || []).filter((p) => p.is_published).length,
    skillsCount: (data.skills || []).filter((s) => s.is_published).length,
    learningCount: (data.learningTopics || []).filter((l) => l.is_published).length,
    certificationsCount:
      (data.certifications || []).filter((c) => c.is_published).length +
      (data.achievements || []).filter((a) => a.is_published).length,
  };

  const renderSection = (section) => {
    switch (section.section_key) {
      case 'hero':
        return (
          <HeroSection
            key={section.id}
            profile={data.profile}
            interests={data.interests}
            socialLinks={data.socialLinks}
            activeResume={data.activeResume}
            settings={data.settings}
          />
        );
      case 'about':
        return (
          <AboutSection
            key={section.id}
            about={data.about}
            profile={data.profile}
            education={data.education}
            stats={verifiedStats}
          />
        );
      case 'skills':
        return <SkillsSection key={section.id} categories={data.skillCategories} skills={data.skills} />;
      case 'projects':
        return (
          <ProjectsSection
            key={section.id}
            projects={data.projects}
            categories={data.projectCategories}
            previewMode={previewMode}
          />
        );
      case 'experience':
        return <ExperienceSection key={section.id} experiences={data.experiences} previewMode={previewMode} />;
      case 'currently_working':
        return <CurrentlyWorkingSection key={section.id} updates={data.currentlyWorking} />;
      case 'learning':
        return <LearningSection key={section.id} topics={data.learningTopics} />;
      case 'timeline':
        return <TimelineSection key={section.id} items={data.timeline} />;
      case 'certifications':
        return (
          <CertificationsSection
            key={section.id}
            certifications={data.certifications}
            achievements={data.achievements}
          />
        );
      case 'contact':
        return <ContactSection key={section.id} profile={data.profile} socialLinks={data.socialLinks} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-obsidian text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1">{orderedSections.map(renderSection)}</main>
      <Footer />
    </div>
  );
}
