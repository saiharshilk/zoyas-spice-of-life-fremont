import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { ActionBar, Nav } from './components/Nav';
import { PatternDefs } from './components/Motifs';
import { t } from './content/i18n';
import { bandDataUri } from './lib/kilim';
import { About } from './sections/About';
import { Favorites } from './sections/Favorites';
import { Footer } from './sections/Footer';
import { Hero } from './sections/Hero';
import { IftarBanner } from './sections/IftarBanner';
import { MenuAndBuffet } from './sections/Menu';
import { Reviews } from './sections/Reviews';
import { Visit } from './sections/Visit';

const kilimVar = { '--kilim': bandDataUri() } as React.CSSProperties;

export default function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div style={kilimVar}>
          <a href="#main" className="skip-link">{t.skip}</a>
          <PatternDefs />
          <Nav />
          <main id="main">
            <IftarBanner />
            <Hero />
            <Favorites />
            <MenuAndBuffet />
            <About />
            <Reviews />
            <Visit />
          </main>
          <Footer />
          <ActionBar />
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
