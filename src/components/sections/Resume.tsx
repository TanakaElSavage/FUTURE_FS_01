import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { 
  Download, FileText, Briefcase, GraduationCap, Award, 
  Code, Calendar, MapPin, ExternalLink, ChevronDown, ChevronUp 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";

interface Experience {
  id: string;
  company: string;
  position: string;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  skills: string[] | null;
}

interface Education {
  id: string;
  school_name: string;
  degree: string | null;
  field_of_study: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
}

interface Skill {
  id: string;
  name: string;
  category: string | null;
  level: number | null;
}

interface Achievement {
  id: string;
  title: string;
  description: string | null;
  date: string | null;
}

type ActiveSection = 'experience' | 'education' | 'skills' | 'achievements';

export const Resume = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [activeSection, setActiveSection] = useState<ActiveSection>('experience');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const [expRes, eduRes, skillsRes, achieveRes, settingsRes] = await Promise.all([
        supabase.from('work_experience').select('*').order('start_date', { ascending: false }),
        supabase.from('education').select('*').order('start_date', { ascending: false }),
        supabase.from('skills').select('*').order('category'),
        supabase.from('achievements').select('*').order('date', { ascending: false }).limit(5),
        supabase.from('site_settings').select('value').eq('key', 'resume_url').single()
      ]);

      if (expRes.data) setExperiences(expRes.data);
      if (eduRes.data) setEducation(eduRes.data);
      if (skillsRes.data) setSkills(skillsRes.data);
      if (achieveRes.data) setAchievements(achieveRes.data);
      if (settingsRes.data?.value) setResumeUrl(settingsRes.data.value as string);
    };
    fetchData();
  }, []);

  const sections = [
    { id: 'experience' as ActiveSection, label: 'Experience', icon: Briefcase, count: experiences.length },
    { id: 'education' as ActiveSection, label: 'Education', icon: GraduationCap, count: education.length },
    { id: 'skills' as ActiveSection, label: 'Skills', icon: Code, count: skills.length },
    { id: 'achievements' as ActiveSection, label: 'Awards', icon: Award, count: achievements.length },
  ];

  const toggleExpand = (id: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Present';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const groupedSkills = skills.reduce((acc, skill) => {
    const category = skill.category || 'Other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(skill);
    return acc;
  }, {} as Record<string, Skill[]>);

  const renderExperience = () => (
    <div className="space-y-4">
      {experiences.map((exp, index) => (
        <motion.div
          key={exp.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="glass-card p-6 rounded-xl hover:bg-secondary/40 transition-all cursor-pointer group"
          onClick={() => toggleExpand(exp.id)}
        >
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h4 className="font-display text-lg font-semibold group-hover:text-primary transition-colors">
                {exp.position}
              </h4>
              <p className="text-primary font-medium">{exp.company}</p>
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(exp.start_date)} — {formatDate(exp.end_date)}
                </span>
                {exp.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {exp.location}
                  </span>
                )}
              </div>
            </div>
            <Button variant="ghost" size="icon" className="shrink-0">
              {expandedItems.has(exp.id) ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </div>
          
          {expandedItems.has(exp.id) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t border-border/50"
            >
              {exp.description && (
                <p className="text-muted-foreground mb-4 whitespace-pre-line">{exp.description}</p>
              )}
              {exp.skills && exp.skills.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {exp.skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
      ))}
      {experiences.length === 0 && (
        <p className="text-center text-muted-foreground py-8">No experience entries yet.</p>
      )}
    </div>
  );

  const renderEducation = () => (
    <div className="space-y-4">
      {education.map((edu, index) => (
        <motion.div
          key={edu.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="glass-card p-6 rounded-xl hover:bg-secondary/40 transition-all cursor-pointer group"
          onClick={() => toggleExpand(edu.id)}
        >
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h4 className="font-display text-lg font-semibold group-hover:text-primary transition-colors">
                {edu.degree || 'Degree'} {edu.field_of_study && `in ${edu.field_of_study}`}
              </h4>
              <p className="text-primary font-medium">{edu.school_name}</p>
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(edu.start_date)} — {formatDate(edu.end_date)}
                </span>
              </div>
            </div>
            <Button variant="ghost" size="icon" className="shrink-0">
              {expandedItems.has(edu.id) ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </div>
          
          {expandedItems.has(edu.id) && edu.description && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 pt-4 border-t border-border/50"
            >
              <p className="text-muted-foreground whitespace-pre-line">{edu.description}</p>
            </motion.div>
          )}
        </motion.div>
      ))}
      {education.length === 0 && (
        <p className="text-center text-muted-foreground py-8">No education entries yet.</p>
      )}
    </div>
  );

  const renderSkills = () => (
    <div className="space-y-6">
      {Object.entries(groupedSkills).map(([category, categorySkills], catIndex) => (
        <motion.div
          key={category}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: catIndex * 0.1 }}
        >
          <h4 className="font-display text-lg font-semibold mb-3 text-primary">{category}</h4>
          <div className="grid gap-3">
            {categorySkills.map((skill, index) => (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: catIndex * 0.1 + index * 0.05 }}
                className="glass-card p-4 rounded-lg"
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">{skill.name}</span>
                  <span className="text-sm text-muted-foreground">{skill.level || 0}%</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${skill.level || 0}%` }}
                    transition={{ duration: 1, delay: catIndex * 0.1 + index * 0.05 }}
                    className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ))}
      {skills.length === 0 && (
        <p className="text-center text-muted-foreground py-8">No skills listed yet.</p>
      )}
    </div>
  );

  const renderAchievements = () => (
    <div className="space-y-4">
      {achievements.map((achievement, index) => (
        <motion.div
          key={achievement.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="glass-card p-6 rounded-xl flex gap-4 items-start"
        >
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Award className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h4 className="font-display text-lg font-semibold">{achievement.title}</h4>
            {achievement.date && (
              <p className="text-sm text-muted-foreground mt-1">
                {new Date(achievement.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </p>
            )}
            {achievement.description && (
              <p className="text-muted-foreground mt-2">{achievement.description}</p>
            )}
          </div>
        </motion.div>
      ))}
      {achievements.length === 0 && (
        <p className="text-center text-muted-foreground py-8">No achievements listed yet.</p>
      )}
    </div>
  );

  return (
    <section id="resume" className="py-24 relative" ref={ref} aria-label="Resume">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-secondary/20 to-transparent" aria-hidden="true" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="section-title font-display">
            Interactive <span className="gradient-text">Resume</span>
          </h2>
          <div className="neon-line max-w-xs mx-auto mb-4" />
          <p className="section-subtitle">Explore my professional journey</p>
          
          {resumeUrl && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.3 }}
              className="mt-6"
            >
              <Button variant="hero" size="lg" asChild>
                <a href={resumeUrl} target="_blank" rel="noopener noreferrer" download>
                  <Download className="h-5 w-5 mr-2" />
                  Download Resume PDF
                </a>
              </Button>
            </motion.div>
          )}
        </motion.div>

        {/* Section Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap justify-center gap-2 mb-8"
        >
          {sections.map((section) => (
            <Button
              key={section.id}
              variant={activeSection === section.id ? "default" : "outline"}
              onClick={() => setActiveSection(section.id)}
              className="gap-2"
            >
              <section.icon className="h-4 w-4" />
              {section.label}
              <Badge variant="secondary" className="ml-1 text-xs">
                {section.count}
              </Badge>
            </Button>
          ))}
        </motion.div>

        {/* Content Area */}
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="max-w-3xl mx-auto"
        >
          {activeSection === 'experience' && renderExperience()}
          {activeSection === 'education' && renderEducation()}
          {activeSection === 'skills' && renderSkills()}
          {activeSection === 'achievements' && renderAchievements()}
        </motion.div>
      </div>
    </section>
  );
};
