import React, { useEffect, useState } from 'react';
import { Award, Briefcase, GraduationCap } from 'lucide-react';
import SectionTitle from '../components/SectionTitle';
import { resumeProfile } from '../data/resumeProfile';

const portfolioStorageKey = 'luis-portfolio-resume-v1';

type SharedProfile = Pick<typeof resumeProfile, 'skills' | 'experience'>;

function getSharedProfile(): SharedProfile | null {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(portfolioStorageKey) ?? 'null');
    if (!Array.isArray(parsed?.skills) || !Array.isArray(parsed?.experience)) return null;
    return parsed as SharedProfile;
  } catch {
    return null;
  }
}

interface TimelineItemProps {
  year: string;
  title: string;
  organization: string;
  techStack?: string;
  description: string;
  icon: React.ReactNode;
}

const TimelineItem: React.FC<TimelineItemProps> = ({ year, title, organization, techStack, description, icon }) => (
  <div className="flex mb-12 opacity-0 animate-on-scroll">
    <div className="mr-4 mt-1">
      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-medium-gray text-silver">{icon}</div>
    </div>
    <div className="flex-1">
      <div className="bg-dark-gray p-6 rounded-lg hover:shadow-lg transition-shadow duration-300">
        <span className="inline-block px-3 py-1 rounded-full bg-medium-gray text-silver text-sm mb-3">{year}</span>
        <h3 className="text-xl font-semibold mb-1">{title}</h3>
        <h4 className="text-silver mb-3">{organization}</h4>
        {techStack && <p className="text-silver text-sm mb-3"><span className="text-white/70 font-semibold">Tech stack:</span> {techStack}</p>}
        {description && <p className="text-white/80">{description}</p>}
      </div>
    </div>
  </div>
);

const Resume = () => {
  const [sharedProfile, setSharedProfile] = useState<SharedProfile | null>(() => getSharedProfile());
  const profile = sharedProfile ? { ...resumeProfile, ...sharedProfile } : resumeProfile;

  useEffect(() => {
    const refreshProfile = () => setSharedProfile(getSharedProfile());
    window.addEventListener('storage', refreshProfile);
    window.addEventListener('resume-profile-synced', refreshProfile);
    return () => {
      window.removeEventListener('storage', refreshProfile);
      window.removeEventListener('resume-profile-synced', refreshProfile);
    };
  }, []);

  return (
  <section id="resume" className="section-container bg-black/60 opacity-0">
    <SectionTitle
      title="Resume"
      subtitle="Recent professional experience, independent engagements, education, and selected technical credentials."
    />

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
      <div>
        <h3 className="text-2xl font-semibold mb-6 flex items-center opacity-0 animate-on-scroll">
          <Briefcase className="mr-2 text-silver" size={24} />
          Work Experience
        </h3>
        <div className="space-y-8">
          {profile.experience.filter((item) => Number(item.period.match(/\d{4}/)?.[0] ?? 0) >= 2020).map((item) => (
            <TimelineItem
              key={`${item.company}-${item.period}`}
              year={item.period}
              title={item.title}
              organization={`${item.company} · ${item.location}`}
              techStack={item.techStack}
              description={item.highlights.join(' ')}
              icon={<Briefcase size={20} />}
            />
          ))}
          {profile.independentProjects.map((item) => (
            <TimelineItem
              key={item.title}
              year="Independent engagement"
              title={item.title}
              organization={item.organization}
              description={item.description}
              icon={<Briefcase size={20} />}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-2xl font-semibold mb-6 flex items-center opacity-0 animate-on-scroll">
          <GraduationCap className="mr-2 text-silver" size={24} />
          Education & Certifications
        </h3>
        <TimelineItem
          year={profile.education.period}
          title={profile.education.title}
          organization={profile.education.institution}
          description=""
          icon={<GraduationCap size={20} />}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {profile.certifications.slice(0, 8).map((item) => (
            <article key={item.title} className="bg-dark-gray border border-white/8 rounded-lg p-4">
              <Award className="text-silver mb-3" size={18} />
              <h4 className="font-semibold leading-snug">{item.title}</h4>
              <p className="text-silver text-sm mt-2">{item.issuer}</p>
              <p className="text-white/55 text-sm">{item.date}</p>
            </article>
          ))}
        </div>
        <p className="text-white/55 text-sm mt-6">Additional credentials are available in the downloadable CV.</p>
      </div>
    </div>

    <div className="flex justify-center mt-12 opacity-0 animate-on-scroll">
      <a href="/portfolio/pdf/resume.pdf" className="btn-primary flex items-center" download="resume.pdf">
        Download CV
      </a>
    </div>
  </section>
  );
};

export default Resume;
