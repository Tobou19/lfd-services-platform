import { AboutPage, aboutMeta } from '@/components/AboutPage';
export const generateMetadata = () => aboutMeta('notre-travail');
export default function Page() { return <AboutPage slug="notre-travail" />; }
