import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { portfolioApi } from '../../api/portfolioApi';
import { useLenis } from '../../hooks/useLenis';
import { LoadingScreen } from '../../components/public/LoadingScreen';
import { DigitalWorldCanvas } from '../../components/public/DigitalWorldCanvas';
import { NavMenu } from '../../components/public/NavMenu';
import { MenuStage } from '../../components/public/MenuStage';
import { SectionTransition } from '../../components/public/SectionTransition';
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
  const [introDone, setIntroDone] = useState(() => Boolean(sessionStorage.getItem('mk_intro_seen')));
  const trackedRef = useRef(false);

  useLenis(true);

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

  const accent = data?.settings?.accent_primary || '#2563EB';

  if (loading && !data) {
    return <LoadingScreen onComplete={() => setIntroDone(true)} accent={accent} />;
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#F4F1EA] text-[#141414] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="font-heading text-4xl font-black uppercase">Unable to Load Portfolio</h1>
        <p className="font-mono text-xs text-[#5E5A54] mt-2 max-w-md">{error || 'Backend services may still be starting up.'}</p>
        <button
          onClick={() => reload(previewMode)}
          className="mt-5 px-6 py-2.5 rounded-full bg-[#2563EB] text-white font-mono text-xs uppercase font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  if (data.settings?.maintenance_mode && !previewMode) {
    return (
      <div className="min-h-screen bg-[#F4F1EA] text-[#141414] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="font-heading text-5xl font-black uppercase">Portfolio Maintenance</h1>
        <p className="font-mono text-xs text-[#5E5A54] mt-2 max-w-md">
          This portfolio is currently undergoing scheduled updates. Please check back shortly.
        </p>
      </div>
    );
  }

  const defaultSections = [
    { id: 'fallback-hero', section_key: 'hero', is_enabled: true },
    { id: 'fallback-about', section_key: 'about', is_enabled: true },
    { id: 'fallback-contact', section_key: 'contact', is_enabled: true },
  ];
  const rawSections = data.sections && data.sections.length > 0 ? data.sections : defaultSections;
  const orderedSections = rawSections.filter((s) => previewMode || s.is_enabled);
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
          <React.Fragment key={section.id}>
            <HeroSection
              profile={data.profile}
              interests={data.interests}
              socialLinks={data.socialLinks}
              activeResume={data.activeResume}
              settings={data.settings}
              startIntro={introDone}
            />
            <SectionTransition from="#F4F1EA" to="#F4F1EA" variant="ribbon-wave" accentColor={accent} />
          </React.Fragment>
        );
      case 'about':
        return (
          <React.Fragment key={section.id}>
            <AboutSection
              about={data.about}
              profile={data.profile}
              interests={data.interests}
              education={data.education}
              stats={verifiedStats}
            />
            <SectionTransition from="#F4F1EA" to="#F4F1EA" variant="wave" />
          </React.Fragment>
        );
      case 'skills':
        return (
          <React.Fragment key={section.id}>
            <SkillsSection categories={data.skillCategories} skills={data.skills} />
            <SectionTransition from="#F4F1EA" to="#ECE8DF" variant="curve" />
          </React.Fragment>
        );
      case 'experience':
        return (
          <React.Fragment key={section.id}>
            <ExperienceSection experiences={data.experiences} previewMode={previewMode} />
          </React.Fragment>
        );
      case 'projects':
        return (
          <React.Fragment key={section.id}>
            <SectionTransition
              from="#ECE8DF"
              to="#ECE8DF"
              variant="ribbon-wave"
              accentColor={accent}
              items={['SHIPPED SYSTEMS', 'MICROSERVICES & APIS', 'FULL-STACK PLATFORMS', 'CASE STUDIES']}
            />
            <ProjectsSection
              projects={data.projects}
              categories={data.projectCategories}
              previewMode={previewMode}
            />
            <SectionTransition from="#ECE8DF" to="#F4F1EA" variant="wave" />
          </React.Fragment>
        );
      case 'currently_working':
        return <CurrentlyWorkingSection key={section.id} updates={data.currentlyWorking} />;
      case 'learning':
        return (
          <React.Fragment key={section.id}>
            <SectionTransition from="#F4F1EA" to="#ECE8DF" variant="wave-alt" />
            <LearningSection topics={data.learningTopics} />
          </React.Fragment>
        );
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
        return (
          <React.Fragment key={section.id}>
            <SectionTransition
              from="#F4F1EA"
              to="#ECE8DF"
              variant="ribbon-wave"
              accentColor={accent}
              items={[
                'AVAILABLE FOR WORK',
                'FULL-STACK & BACKEND SYSTEMS',
                'OPEN TO COLLABORATION',
                "LET'S BUILD SOMETHING REMARKABLE",
              ]}
            />
            <ContactSection profile={data.profile} socialLinks={data.socialLinks} settings={data.settings} />
          </React.Fragment>
        );
      default:
        return null;
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F4F1EA] text-[#141414]">
      {!introDone && (
        <LoadingScreen
          accent={accent}
          onComplete={() => {
            sessionStorage.setItem('mk_intro_seen', '1');
            setIntroDone(true);
          }}
        />
      )}
      <DigitalWorldCanvas accentHex={accent} />
      <NavMenu />
      <MenuStage>
        <main className="relative z-10 w-full overflow-x-clip">{orderedSections.map(renderSection)}</main>
      </MenuStage>
    </div>
  );
}
