import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useSmoothScroll } from './animation/useSmoothScroll';
import { GlobalBackgroundVideo } from './components/GlobalBackgroundVideo';
import { FloatingThemeToggle } from './components/FloatingThemeToggle';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { LiveAvatarSimulatorSection } from './components/LiveAvatarSimulatorSection';
import { VisionTelemetrySection } from './components/VisionTelemetrySection';
import { ProjectsSection } from './components/ProjectsSection';
import { LanguageGridSection } from './components/LanguageGridSection';
import { BrandsSection } from './components/BrandsSection';
import { DownloadSection } from './components/DownloadSection';
import { WaitlistSection } from './components/WaitlistSection';
import { Footer } from './components/Footer';
import { EmailModal } from './components/EmailModal';
import { ContactModal } from './components/ContactModal';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ProjectsModal } from './components/ProjectsModal';
import { DiscoveryCallModal } from './components/DiscoveryCallModal';
import { CommandPalette } from './components/CommandPalette';
import { HCIFloatingNavigator } from './components/HCIFloatingNavigator';
import { BreakthroughProject } from './data/hastivoData';
import { GestureType } from './three/SignAvatarScene';

// Platform Pages
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { OnboardingPage } from './pages/OnboardingPage';
import { XPTutorialPage } from './pages/XPTutorialPage';
import { GuestXPGuidePage } from './pages/GuestXPGuidePage';
import { ModerationPage } from './pages/ModerationPage';
import { TextToSignPage } from './pages/TextToSignPage';
import { SignToTextPage } from './pages/SignToTextPage';
import { RealTimeConversationPage } from './pages/RealTimeConversationPage';
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';

function LandingPageWrapper() {
  useSmoothScroll();
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [projectsModalOpen, setProjectsModalOpen] = useState(false);
  const [discoveryModalOpen, setDiscoveryModalOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<BreakthroughProject | null>(null);

  const handleSelectGestureFromPalette = (gesture: GestureType) => {
    const el = document.querySelector('#simulator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen bg-[var(--background)] text-[var(--text-primary)] transition-colors">
      <GlobalBackgroundVideo />
      <HCIFloatingNavigator />
      <FloatingThemeToggle />

      <div className="site-wrapper flex flex-col min-h-screen relative z-10">
        <main className="flex-1">
          <HeroSection onOpenDiscoveryCall={() => setDiscoveryModalOpen(true)} />
          <ServicesSection />
          <LiveAvatarSimulatorSection />
          <VisionTelemetrySection />
          <ProjectsSection
            onSelectProject={(project) => setSelectedProject(project)}
            onOpenAllProjects={() => setProjectsModalOpen(true)}
          />
          <LanguageGridSection />
          <BrandsSection />
          <DownloadSection />
          <WaitlistSection />
        </main>
        <Footer onOpenEmailModal={() => setEmailModalOpen(true)} />
      </div>

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onToggle={() => setCommandPaletteOpen((prev) => !prev)}
        onSelectGesture={handleSelectGestureFromPalette}
        onOpenContact={() => setContactModalOpen(true)}
        onOpenDiscoveryCall={() => setDiscoveryModalOpen(true)}
      />

      <EmailModal
        isOpen={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
      />

      <ContactModal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
      />

      <ProjectsModal
        isOpen={projectsModalOpen}
        onClose={() => setProjectsModalOpen(false)}
        onSelectProject={(project) => setSelectedProject(project)}
      />

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onSelectProject={(project) => setSelectedProject(project)}
      />

      <DiscoveryCallModal
        isOpen={discoveryModalOpen}
        onClose={() => setDiscoveryModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            {/* Main Showcase Landing */}
            <Route path="/" element={<LandingPageWrapper />} />

            {/* Authentication & Onboarding */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />

            {/* XP Tutorials & User Guidance */}
            <Route path="/xp-guide" element={<XPTutorialPage />} />
            <Route path="/guest-xp-guide" element={<GuestXPGuidePage />} />

            {/* Core Translation Workspaces */}
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/text-to-sign" element={<TextToSignPage />} />
            <Route path="/sign-to-text" element={<SignToTextPage />} />
            <Route path="/conversation" element={<RealTimeConversationPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/settings" element={<SettingsPage />} />

            {/* Admin & Moderation Queue */}
            <Route path="/admin/moderation" element={<ModerationPage />} />

            {/* Fallback to Home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
