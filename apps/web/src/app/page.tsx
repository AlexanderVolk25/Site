import { HeroSection } from '@/components/home/HeroSection';
import { ServerStatus } from '@/components/home/ServerStatus';
import { FeaturedShop } from '@/components/home/FeaturedShop';
import { LatestNews } from '@/components/home/LatestNews';
import { SocialLinks } from '@/components/home/SocialLinks';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <div className="container mx-auto px-4 py-8 space-y-12">
        <ServerStatus />
        <FeaturedShop />
        <LatestNews />
        <SocialLinks />
      </div>
    </div>
  );
}
