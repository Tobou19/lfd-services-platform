import { AboutPage, aboutMeta } from '@/components/AboutPage';
export const generateMetadata = () => aboutMeta('la-mission');
export default function Page() { return <AboutPage slug="la-mission" />; }
