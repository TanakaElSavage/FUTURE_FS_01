import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { 
  Plus, Trash2, Edit2, Save, X, LogOut, 
  Briefcase, Trophy, Code, Home, Heart, Building2
} from 'lucide-react';

type Tab = 'projects' | 'achievements' | 'skills' | 'volunteer' | 'experience';

interface Project {
  id: string;
  title: string;
  description: string | null;
  tech_stack: string[] | null;
  category: string | null;
  image_url: string | null;
  github_url: string | null;
  live_url: string | null;
  featured: boolean | null;
}

interface Achievement {
  id: string;
  title: string;
  description: string | null;
  date: string | null;
  icon: string | null;
}

interface Skill {
  id: string;
  name: string;
  level: number | null;
  category: string | null;
}

interface VolunteerWork {
  id: string;
  organization: string;
  role: string | null;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  impact: string | null;
}

interface WorkExperience {
  id: string;
  company: string;
  position: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  location: string | null;
  skills: string[] | null;
}

const Admin = () => {
  const { user, isAdmin, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('projects');
  
  // Data states
  const [projects, setProjects] = useState<Project[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [volunteerWork, setVolunteerWork] = useState<VolunteerWork[]>([]);
  const [workExperience, setWorkExperience] = useState<WorkExperience[]>([]);
  
  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Record<string, unknown>>({});

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, activeTab]);

  const fetchData = async () => {
    if (activeTab === 'projects') {
      const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
      setProjects(data || []);
    } else if (activeTab === 'achievements') {
      const { data } = await supabase.from('achievements').select('*').order('created_at', { ascending: false });
      setAchievements(data || []);
    } else if (activeTab === 'skills') {
      const { data } = await supabase.from('skills').select('*').order('created_at', { ascending: false });
      setSkills(data || []);
    } else if (activeTab === 'volunteer') {
      const { data } = await supabase.from('volunteer_work').select('*').order('created_at', { ascending: false });
      setVolunteerWork(data || []);
    } else if (activeTab === 'experience') {
      const { data } = await supabase.from('work_experience').select('*').order('created_at', { ascending: false });
      setWorkExperience(data || []);
    }
  };

  const handleSave = async () => {
    try {
      if (activeTab === 'projects') {
        const projectData = {
          title: formData.title as string,
          description: formData.description as string,
          tech_stack: (formData.tech_stack as string)?.split(',').map(t => t.trim()) || [],
          category: formData.category as string || 'Software',
          github_url: formData.github_url as string,
          live_url: formData.live_url as string,
          featured: formData.featured as boolean || false,
        };
        
        if (editingId) {
          const { error } = await supabase.from('projects').update(projectData).eq('id', editingId);
          if (error) throw error;
          toast.success('Project updated!');
        } else {
          const { error } = await supabase.from('projects').insert(projectData);
          if (error) throw error;
          toast.success('Project added!');
        }
      } else if (activeTab === 'achievements') {
        const achievementData = {
          title: formData.title as string,
          description: formData.description as string,
          date: formData.date as string,
          icon: formData.icon as string || 'trophy',
        };
        
        if (editingId) {
          const { error } = await supabase.from('achievements').update(achievementData).eq('id', editingId);
          if (error) throw error;
          toast.success('Achievement updated!');
        } else {
          const { error } = await supabase.from('achievements').insert(achievementData);
          if (error) throw error;
          toast.success('Achievement added!');
        }
      } else if (activeTab === 'skills') {
        const skillData = {
          name: formData.name as string,
          level: Number(formData.level) || 80,
          category: formData.category as string || 'Programming',
        };
        
        if (editingId) {
          const { error } = await supabase.from('skills').update(skillData).eq('id', editingId);
          if (error) throw error;
          toast.success('Skill updated!');
        } else {
          const { error } = await supabase.from('skills').insert(skillData);
          if (error) throw error;
          toast.success('Skill added!');
        }
      } else if (activeTab === 'volunteer') {
        const volunteerData = {
          organization: formData.organization as string,
          role: formData.role as string,
          description: formData.description as string,
          start_date: formData.start_date as string,
          end_date: formData.end_date as string,
          impact: formData.impact as string,
        };
        
        if (editingId) {
          const { error } = await supabase.from('volunteer_work').update(volunteerData).eq('id', editingId);
          if (error) throw error;
          toast.success('Volunteer work updated!');
        } else {
          const { error } = await supabase.from('volunteer_work').insert(volunteerData);
          if (error) throw error;
          toast.success('Volunteer work added!');
        }
      } else if (activeTab === 'experience') {
        const experienceData = {
          company: formData.company as string,
          position: formData.position as string,
          description: formData.description as string,
          start_date: formData.start_date as string,
          end_date: formData.end_date as string,
          location: formData.location as string,
          skills: (formData.skills as string)?.split(',').map(s => s.trim()) || [],
        };
        
        if (editingId) {
          const { error } = await supabase.from('work_experience').update(experienceData).eq('id', editingId);
          if (error) throw error;
          toast.success('Work experience updated!');
        } else {
          const { error } = await supabase.from('work_experience').insert(experienceData);
          if (error) throw error;
          toast.success('Work experience added!');
        }
      }
      
      setShowForm(false);
      setEditingId(null);
      setFormData({});
      fetchData();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to save';
      toast.error(message);
    }
  };

  const handleDelete = async (id: string, table: 'projects' | 'achievements' | 'skills' | 'volunteer_work' | 'work_experience') => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    try {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      toast.success('Item deleted!');
      fetchData();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to delete';
      toast.error(message);
    }
  };

  const handleEdit = (item: Project | Achievement | Skill | VolunteerWork | WorkExperience) => {
    setEditingId(item.id);
    if ('tech_stack' in item) {
      setFormData({ ...item, tech_stack: item.tech_stack?.join(', ') || '' });
    } else if ('skills' in item && item.skills) {
      setFormData({ ...item, skills: item.skills?.join(', ') || '' });
    } else {
      setFormData({ ...item });
    }
    setShowForm(true);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const tabs = [
    { id: 'projects' as Tab, label: 'Projects', icon: Briefcase },
    { id: 'achievements' as Tab, label: 'Achievements', icon: Trophy },
    { id: 'skills' as Tab, label: 'Skills', icon: Code },
    { id: 'volunteer' as Tab, label: 'Volunteer', icon: Heart },
    { id: 'experience' as Tab, label: 'Experience', icon: Building2 },
  ];

  const getTabLabel = () => {
    const labels: Record<Tab, string> = {
      projects: 'project',
      achievements: 'achievement',
      skills: 'skill',
      volunteer: 'volunteer work',
      experience: 'work experience',
    };
    return labels[activeTab];
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="font-display text-xl font-bold gradient-text">Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            {!isAdmin && (
              <span className="text-sm text-yellow-500 bg-yellow-500/10 px-3 py-1 rounded-full">
                View Only Mode
              </span>
            )}
            <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
              <Home className="h-4 w-4 mr-2" /> View Site
            </Button>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" /> Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2 flex-wrap">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? 'default' : 'outline'}
              onClick={() => { setActiveTab(tab.id); setShowForm(false); }}
              className={`flex items-center gap-2 ${
                activeTab === tab.id 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-secondary/50 text-foreground hover:bg-secondary'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </Button>
          ))}
        </div>

        {/* Add Button */}
        {isAdmin && !showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
            <Button 
              variant="default"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => { setShowForm(true); setEditingId(null); setFormData({}); }}
            >
              <Plus className="h-4 w-4 mr-2" /> Add {getTabLabel()}
            </Button>
          </motion.div>
        )}

        {/* Form */}
        {showForm && isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 mb-8"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold">
                {editingId ? 'Edit' : 'Add'} {getTabLabel()}
              </h2>
              <Button variant="ghost" size="icon" onClick={() => { setShowForm(false); setFormData({}); }}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid gap-4">
              {activeTab === 'projects' && (
                <>
                  <Input
                    placeholder="Title"
                    value={(formData.title as string) || ''}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                  <Textarea
                    placeholder="Description"
                    value={(formData.description as string) || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                  <Input
                    placeholder="Tech Stack (comma separated)"
                    value={(formData.tech_stack as string) || ''}
                    onChange={(e) => setFormData({ ...formData, tech_stack: e.target.value })}
                  />
                  <Input
                    placeholder="Category (Software, Hardware, Research)"
                    value={(formData.category as string) || ''}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                  <Input
                    placeholder="GitHub URL"
                    value={(formData.github_url as string) || ''}
                    onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                  />
                  <Input
                    placeholder="Live Demo URL"
                    value={(formData.live_url as string) || ''}
                    onChange={(e) => setFormData({ ...formData, live_url: e.target.value })}
                  />
                </>
              )}

              {activeTab === 'achievements' && (
                <>
                  <Input
                    placeholder="Title"
                    value={(formData.title as string) || ''}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                  <Textarea
                    placeholder="Description"
                    value={(formData.description as string) || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                  <Input
                    placeholder="Date (e.g., 2024)"
                    value={(formData.date as string) || ''}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </>
              )}

              {activeTab === 'skills' && (
                <>
                  <Input
                    placeholder="Skill Name"
                    value={(formData.name as string) || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                  <Input
                    type="number"
                    placeholder="Level (0-100)"
                    value={(formData.level as number) || 80}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                    min={0}
                    max={100}
                  />
                  <Input
                    placeholder="Category (Programming, Engineering, Leadership)"
                    value={(formData.category as string) || ''}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </>
              )}

              {activeTab === 'volunteer' && (
                <>
                  <Input
                    placeholder="Organization"
                    value={(formData.organization as string) || ''}
                    onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                  />
                  <Input
                    placeholder="Role"
                    value={(formData.role as string) || ''}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  />
                  <Textarea
                    placeholder="Description"
                    value={(formData.description as string) || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      placeholder="Start Date (e.g., Jan 2023)"
                      value={(formData.start_date as string) || ''}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    />
                    <Input
                      placeholder="End Date (or 'Present')"
                      value={(formData.end_date as string) || ''}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    />
                  </div>
                  <Textarea
                    placeholder="Impact / Key Achievements"
                    value={(formData.impact as string) || ''}
                    onChange={(e) => setFormData({ ...formData, impact: e.target.value })}
                  />
                </>
              )}

              {activeTab === 'experience' && (
                <>
                  <Input
                    placeholder="Company"
                    value={(formData.company as string) || ''}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  />
                  <Input
                    placeholder="Position"
                    value={(formData.position as string) || ''}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  />
                  <Textarea
                    placeholder="Description"
                    value={(formData.description as string) || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                  <Input
                    placeholder="Location"
                    value={(formData.location as string) || ''}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      placeholder="Start Date (e.g., Jan 2023)"
                      value={(formData.start_date as string) || ''}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    />
                    <Input
                      placeholder="End Date (or 'Present')"
                      value={(formData.end_date as string) || ''}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    />
                  </div>
                  <Input
                    placeholder="Skills (comma separated)"
                    value={(formData.skills as string) || ''}
                    onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  />
                </>
              )}

              <Button 
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={handleSave}
              >
                <Save className="h-4 w-4 mr-2" /> Save
              </Button>
            </div>
          </motion.div>
        )}

        {/* Data List */}
        <div className="space-y-4">
          {activeTab === 'projects' && projects.map((project) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-4 flex items-center justify-between"
            >
              <div>
                <h3 className="font-semibold text-foreground">{project.title}</h3>
                <p className="text-sm text-muted-foreground">{project.category} • {project.tech_stack?.join(', ')}</p>
              </div>
              {isAdmin && (
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(project)}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(project.id, 'projects')}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              )}
            </motion.div>
          ))}

          {activeTab === 'achievements' && achievements.map((achievement) => (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-4 flex items-center justify-between"
            >
              <div>
                <h3 className="font-semibold text-foreground">{achievement.title}</h3>
                <p className="text-sm text-muted-foreground">{achievement.date}</p>
              </div>
              {isAdmin && (
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(achievement)}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(achievement.id, 'achievements')}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              )}
            </motion.div>
          ))}

          {activeTab === 'skills' && skills.map((skill) => (
            <motion.div
              key={skill.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-4 flex items-center justify-between"
            >
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-foreground">{skill.name}</h3>
                  <span className="text-sm text-muted-foreground">{skill.level}%</span>
                </div>
                <div className="skill-bar">
                  <div className="skill-bar-fill" style={{ width: `${skill.level}%` }} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">{skill.category}</p>
              </div>
              {isAdmin && (
                <div className="flex gap-2 ml-4">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(skill)}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(skill.id, 'skills')}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              )}
            </motion.div>
          ))}

          {activeTab === 'volunteer' && volunteerWork.map((work) => (
            <motion.div
              key={work.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-4 flex items-center justify-between"
            >
              <div>
                <h3 className="font-semibold text-foreground">{work.organization}</h3>
                <p className="text-sm text-primary">{work.role}</p>
                <p className="text-sm text-muted-foreground">{work.start_date} - {work.end_date || 'Present'}</p>
              </div>
              {isAdmin && (
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(work)}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(work.id, 'volunteer_work')}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              )}
            </motion.div>
          ))}

          {activeTab === 'experience' && workExperience.map((exp) => (
            <motion.div
              key={exp.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-4 flex items-center justify-between"
            >
              <div>
                <h3 className="font-semibold text-foreground">{exp.position}</h3>
                <p className="text-sm text-primary">{exp.company}</p>
                <p className="text-sm text-muted-foreground">{exp.location} • {exp.start_date} - {exp.end_date || 'Present'}</p>
              </div>
              {isAdmin && (
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(exp)}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(exp.id, 'work_experience')}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              )}
            </motion.div>
          ))}

          {((activeTab === 'projects' && projects.length === 0) ||
            (activeTab === 'achievements' && achievements.length === 0) ||
            (activeTab === 'skills' && skills.length === 0) ||
            (activeTab === 'volunteer' && volunteerWork.length === 0) ||
            (activeTab === 'experience' && workExperience.length === 0)) && (
            <div className="text-center py-12 text-muted-foreground">
              No {getTabLabel()}s yet. {isAdmin && 'Click "Add" to create one.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin;
