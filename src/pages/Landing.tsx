import Hero from '../components/landing/Hero';
import Header from '../components/landing/Header';
import HowItWorks from '../components/landing/HowItWorks';
import Benefits from '../components/landing/Benefits';
import Faq from '../components/landing/Faq';
import WaitlistForm from '../components/landing/WaitlistForm';
import Footer from '../components/landing/Footer';
import { useReveal } from '../lib/useReveal';
export default function Landing() {
  const ref = useReveal();
  return (
    <div className="landing" ref={ref}>
      <Header />
      <Hero />
      <main>
        <HowItWorks />
        <Benefits />
        <Faq />
        <WaitlistForm />
      </main>
      <Footer />
    </div>
  );
}
