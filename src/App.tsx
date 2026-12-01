import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { PortfolioProvider } from './context/PortfolioContext';
import { Layout } from './components/Layout';
import { ScrollToTop } from './components/ScrollToTop';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { SkillsPage } from './pages/SkillsPage';
import { ServicesPage } from './pages/ServicesPage';
import { WorkPage } from './pages/WorkPage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { GamesToolsPage } from './pages/GamesToolsPage';
import { ResumePage } from './pages/ResumePage';
import { ContactPage } from './pages/ContactPage';
import { NepaliDateConverterPage } from './pages/tools/NepaliDateConverterPage';
import { ColorPaletteStudioPage } from './pages/tools/ColorPaletteStudioPage';
import { TypeScaleCalculatorPage } from './pages/tools/TypeScaleCalculatorPage';
import { DinoRunnerPage } from './pages/tools/DinoRunnerPage';
import { SnakeArcadePage } from './pages/tools/SnakeArcadePage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <PortfolioProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Private Realtime CMS Routes */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />

            {/* 8 True Independent Public Routes + /work/:slug + 5 Tool Sub-Routes */}
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/skills" element={<SkillsPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/work" element={<WorkPage />} />
              <Route path="/work/:slug" element={<CaseStudyPage />} />
              <Route path="/games-tools" element={<GamesToolsPage />} />
              <Route path="/games-tools/nepali-date-converter" element={<NepaliDateConverterPage />} />
              <Route path="/games-tools/color-palette-studio" element={<ColorPaletteStudioPage />} />
              <Route path="/games-tools/type-scale-calculator" element={<TypeScaleCalculatorPage />} />
              <Route path="/games-tools/dino-runner" element={<DinoRunnerPage />} />
              <Route path="/games-tools/snake-arcade" element={<SnakeArcadePage />} />
              <Route path="/resume" element={<ResumePage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Legacy /arcade redirect to new /games-tools route */}
              <Route path="/arcade" element={<Navigate to="/games-tools" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </PortfolioProvider>
    </ThemeProvider>
  );
};

export default App;
