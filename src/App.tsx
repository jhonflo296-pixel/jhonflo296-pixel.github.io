import { useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProjectReel } from './components/ProjectReel';
import { ProcessPath } from './components/ProcessPath';
import { Capabilities } from './components/Capabilities';
import { ContactFooter } from './components/ContactFooter';
import { startScroll } from './lib/scroll';

export default function App() {
  useEffect(() => {
    return startScroll();
  }, []);

  return (
    <div className="min-h-screen bg-[#05070c] text-[#f3f6fb]">
      <Navbar />
      <main>
        <Hero />
        <ProjectReel />
        <ProcessPath />
        <Capabilities />
      </main>
      <ContactFooter />
    </div>
  );
}
