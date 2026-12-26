import { AboutPage, aboutMeta } from '@/components/AboutPage';
export const generateMetadata = () => aboutMeta('la-direction');
export default function Page() { return <AboutPage slug="la-direction" />; }
