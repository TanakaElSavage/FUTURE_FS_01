import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { 
  Plus, Trash2, Edit2, Save, X, LogOut, 
  Briefcase, Trophy, Code, Home, Heart, Building2, FileText, Target, Settings, Clock, Globe, Sparkles, ClipboardList, Download, Mail, Filter, GraduationCap, Award, Palette
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ImageUpload from '@/components/admin/ImageUpload';
import ImageCropUpload from '@/components/admin/ImageCropUpload';
import MediaUpload from '@/components/admin/MediaUpload';
import FileUpload from '@/components/admin/FileUpload';
import { SortableList } from '@/components/admin/SortableList';

type Tab = 'projects' | 'graphic_design' | 'achievements' | 'skills' | 'volunteer' | 'experience' | 'blog' | 'goals' | 'timeline' | 'languages' | 'interests' | 'applications' | 'education' | 'certificates' | 'settings';

interface ContactSettings {
  email: string;
  phone: string;
  location: string;
  github: string;
  linkedin: string;
  instagram: string;
  facebook: string;
}

interface AboutSettings {
  name: string;
  title: string;
  bio1: string;
  bio2: string;
  profileLocation: string;
  profilePhoto: string;
}

interface Collaborator {
  name: string;
  role?: string;
  link?: string;
}

interface Project {
  id: string;
  title: string;
  description: string | null;
  tech_stack: string[] | null;
  category: string | null;
  github_url: string | null;
  live_url: string | null;
  image_url: string | null;
  image_urls: string[] | null;
  collaborators: Collaborator[] | null;
  sort_order?: number | null;
}

interface Achievement {
  id: string;
  title: string;
  description: string | null;
  date: string | null;
  icon: string | null;
  image_url: string | null;
  image_urls: string[] | null;
  sort_order?: number | null;
}

interface Skill {
  id: string;
  name: string;
  level: number | null;
  category: string | null;
  sort_order?: number | null;
}

interface VolunteerWork {
  id: string;
  organization: string;
  role: string | null;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  impact: string | null;
  media_urls: string[] | null;
  sort_order?: number | null;
}

interface Education {
  id: string;
  school_name: string;
  degree: string | null;
  field_of_study: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  certificates: string[] | null;
  transcripts: string[] | null;
  sort_order?: number | null;
}

interface Certificate {
  id: string;
  title: string;
  issuing_organization: string;
  issue_date: string | null;
  expiry_date: string | null;
  credential_id: string | null;
  credential_url: string | null;
  image_url: string | null;
  image_urls: string[] | null;
  sort_order?: number | null;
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
  sort_order?: number | null;
}

interface BlogPost {
  id: string;
  title: string;
  excerpt: string | null;
  content: string | null;
  category: string | null;
  tags: string[] | null;
  published: boolean | null;
  cover_image_url: string | null;
  sort_order?: number | null;
}

interface Goal {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  progress: number | null;
  deadline: string | null;
  completed: boolean | null;
  priority: string | null;
}

interface TimelineEvent {
  id: string;
  year: string;
  title: string;
  description: string | null;
  sort_order: number | null;
}

interface Language {
  id: string;
  name: string;
  fluency_level: string;
  sort_order: number | null;
}

interface Interest {
  id: string;
  name: string;
  sort_order: number | null;
}

interface Application {
  id: string;
  opportunity_name: string;
  organization: string;
  opportunity_type: string;
  description: string | null;
  application_url: string | null;
  deadline: string | null;
  applied_date: string | null;
  status: string;
  response_date: string | null;
  notes: string | null;
}

interface GraphicDesignItem {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  image_urls: string[] | null;
  tools_used: string[] | null;
  client: string | null;
  project_url: string | null;
  featured: boolean | null;
  sort_order?: number | null;
}

const Admin = () => {
  const { user, isAdmin, loading, adminCheckComplete, signOut } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('projects');
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [graphicDesigns, setGraphicDesigns] = useState<GraphicDesignItem[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [volunteerWork, setVolunteerWork] = useState<VolunteerWork[]>([]);
  const [workExperience, setWorkExperience] = useState<WorkExperience[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [contactSettings, setContactSettings] = useState<ContactSettings>({
    email: '',
    phone: '',
    location: '',
    github: '',
    linkedin: '',
    instagram: '',
    facebook: '',
  });
  const [aboutSettings, setAboutSettings] = useState<AboutSettings>({
    name: '',
    title: '',
    bio1: '',
    bio2: '',
    profileLocation: '',
    profilePhoto: '',
  });
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  
  // Application filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [deadlineFilter, setDeadlineFilter] = useState<string>('all');

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) fetchData();
  }, [user, activeTab]);

  const fetchData = async () => {
    if (activeTab === 'projects') {
      const { data } = await supabase.from('projects').select('*').order('sort_order', { ascending: true });
      const mappedData = (data || []).map(p => ({
        ...p,
        collaborators: (p.collaborators as unknown as Collaborator[]) || []
      }));
      setProjects(mappedData);
    } else if (activeTab === 'graphic_design') {
      const { data } = await supabase.from('graphic_designs').select('*').order('sort_order', { ascending: true });
      setGraphicDesigns(data || []);
    } else if (activeTab === 'achievements') {
      const { data } = await supabase.from('achievements').select('*').order('sort_order', { ascending: true });
      setAchievements(data || []);
    } else if (activeTab === 'skills') {
      const { data } = await supabase.from('skills').select('*').order('sort_order', { ascending: true });
      setSkills(data || []);
    } else if (activeTab === 'volunteer') {
      const { data } = await supabase.from('volunteer_work').select('*').order('sort_order', { ascending: true });
      setVolunteerWork(data || []);
    } else if (activeTab === 'experience') {
      const { data } = await supabase.from('work_experience').select('*').order('sort_order', { ascending: true });
      setWorkExperience(data || []);
    } else if (activeTab === 'blog') {
      const { data } = await supabase.from('blog_posts').select('*').order('sort_order', { ascending: true });
      setBlogPosts(data || []);
    } else if (activeTab === 'goals') {
      const { data } = await supabase.from('goals').select('*').order('created_at', { ascending: false });
      setGoals(data || []);
    } else if (activeTab === 'timeline') {
      const { data } = await supabase.from('timeline_events').select('*').order('sort_order', { ascending: true });
      setTimelineEvents(data || []);
    } else if (activeTab === 'languages') {
      const { data } = await supabase.from('languages').select('*').order('sort_order', { ascending: true });
      setLanguages(data || []);
    } else if (activeTab === 'interests') {
      const { data } = await supabase.from('interests').select('*').order('sort_order', { ascending: true });
      setInterests(data || []);
    } else if (activeTab === 'applications') {
      const { data } = await supabase.from('applications').select('*').order('created_at', { ascending: false });
      setApplications(data || []);
    } else if (activeTab === 'education') {
      const { data } = await supabase.from('education').select('*').order('sort_order', { ascending: true });
      setEducation(data || []);
    } else if (activeTab === 'certificates') {
      const { data } = await supabase.from('certificates').select('*').order('sort_order', { ascending: true });
      setCertificates(data || []);
    } else if (activeTab === 'settings') {
      const { data: contactData } = await supabase.from('site_settings').select('*').eq('key', 'contact_info').maybeSingle();
      if (contactData?.value && typeof contactData.value === 'object' && !Array.isArray(contactData.value)) {
        setContactSettings(contactData.value as unknown as ContactSettings);
      }
      const { data: aboutData } = await supabase.from('site_settings').select('*').eq('key', 'about_info').maybeSingle();
      if (aboutData?.value && typeof aboutData.value === 'object' && !Array.isArray(aboutData.value)) {
        setAboutSettings(aboutData.value as unknown as AboutSettings);
      }
    }
  };

  const handleSave = async () => {
    try {
      if (activeTab === 'projects') {
        // Parse collaborators from JSON string
        let collaborators: Collaborator[] = [];
        try {
          if (formData.collaborators_json) {
            collaborators = JSON.parse(formData.collaborators_json as string);
          }
        } catch {
          collaborators = [];
        }
        
        const data = {
          title: formData.title as string,
          description: formData.description as string,
          tech_stack: (formData.tech_stack as string)?.split(',').map(t => t.trim()) || [],
          category: formData.category as string || 'Software',
          github_url: formData.github_url as string,
          live_url: formData.live_url as string,
          image_url: formData.image_url as string || null,
          collaborators: collaborators as unknown as null,
        };
        if (editingId) {
          await supabase.from('projects').update(data).eq('id', editingId);
        } else {
          await supabase.from('projects').insert(data);
        }
      } else if (activeTab === 'graphic_design') {
        const data = {
          title: formData.title as string,
          description: formData.description as string,
          category: formData.category as string || 'General',
          image_urls: (formData.image_urls as string[]) || [],
          tools_used: (formData.tools_used as string)?.split(',').map(t => t.trim()) || [],
          client: formData.client as string || null,
          project_url: formData.project_url as string || null,
          featured: formData.featured as boolean || false,
        };
        if (editingId) {
          await supabase.from('graphic_designs').update(data).eq('id', editingId);
        } else {
          await supabase.from('graphic_designs').insert(data);
        }
      } else if (activeTab === 'achievements') {
        const data = {
          title: formData.title as string,
          description: formData.description as string,
          date: formData.date as string,
          icon: (formData.icon as string) || 'trophy',
        };
        if (editingId) {
          await supabase.from('achievements').update(data).eq('id', editingId);
        } else {
          await supabase.from('achievements').insert(data);
        }
      } else if (activeTab === 'skills') {
        const data = {
          name: formData.name as string,
          level: Number(formData.level) || 80,
          category: formData.category as string || 'Programming',
        };
        if (editingId) {
          await supabase.from('skills').update(data).eq('id', editingId);
        } else {
          await supabase.from('skills').insert(data);
        }
      } else if (activeTab === 'volunteer') {
        const data = {
          organization: formData.organization as string,
          role: formData.role as string,
          description: formData.description as string,
          start_date: formData.start_date as string,
          end_date: formData.end_date as string,
          impact: formData.impact as string,
          media_urls: (formData.media_urls as string[]) || [],
        };
        if (editingId) {
          await supabase.from('volunteer_work').update(data).eq('id', editingId);
        } else {
          await supabase.from('volunteer_work').insert(data);
        }
      } else if (activeTab === 'education') {
        const data = {
          school_name: formData.school_name as string,
          degree: formData.degree as string,
          field_of_study: formData.field_of_study as string,
          start_date: formData.start_date as string,
          end_date: formData.end_date as string,
          description: formData.description as string,
          certificates: (formData.certificates as string[]) || [],
          transcripts: (formData.transcripts as string[]) || [],
        };
        if (editingId) {
          await supabase.from('education').update(data).eq('id', editingId);
        } else {
          await supabase.from('education').insert(data);
        }
      } else if (activeTab === 'certificates') {
        const data = {
          title: formData.title as string,
          issuing_organization: formData.issuing_organization as string,
          issue_date: formData.issue_date as string,
          expiry_date: formData.expiry_date as string,
          credential_id: formData.credential_id as string,
          credential_url: formData.credential_url as string,
          image_url: formData.image_url as string,
        };
        if (editingId) {
          await supabase.from('certificates').update(data).eq('id', editingId);
        } else {
          await supabase.from('certificates').insert(data);
        }
      } else if (activeTab === 'experience') {
        const data = {
          company: formData.company as string,
          position: formData.position as string,
          description: formData.description as string,
          start_date: formData.start_date as string,
          end_date: formData.end_date as string,
          location: formData.location as string,
          skills: (formData.skills as string)?.split(',').map(s => s.trim()) || [],
        };
        if (editingId) {
          await supabase.from('work_experience').update(data).eq('id', editingId);
        } else {
          await supabase.from('work_experience').insert(data);
        }
      } else if (activeTab === 'blog') {
        const data = {
          title: formData.title as string,
          excerpt: formData.excerpt as string,
          content: formData.content as string,
          category: formData.category as string || 'Article',
          tags: (formData.tags as string)?.split(',').map(t => t.trim()) || [],
          published: formData.published as boolean || false,
          published_at: formData.published ? new Date().toISOString() : null,
          cover_image_url: formData.cover_image_url as string || null,
        };
        if (editingId) {
          await supabase.from('blog_posts').update(data).eq('id', editingId);
        } else {
          await supabase.from('blog_posts').insert(data);
        }
      } else if (activeTab === 'goals') {
        const data = {
          title: formData.title as string,
          description: formData.description as string,
          category: formData.category as string || 'Personal',
          progress: Number(formData.progress) || 0,
          deadline: formData.deadline as string || null,
          completed: formData.completed as boolean || false,
          priority: formData.priority as string || 'medium',
        };
        if (editingId) {
          await supabase.from('goals').update(data).eq('id', editingId);
        } else {
          await supabase.from('goals').insert(data);
        }
      } else if (activeTab === 'timeline') {
        const data = {
          year: formData.year as string,
          title: formData.title as string,
          description: formData.description as string,
          sort_order: Number(formData.sort_order) || 0,
        };
        if (editingId) {
          await supabase.from('timeline_events').update(data).eq('id', editingId);
        } else {
          await supabase.from('timeline_events').insert(data);
        }
      } else if (activeTab === 'languages') {
        const data = {
          name: formData.name as string,
          fluency_level: formData.fluency_level as string || 'Intermediate',
          sort_order: Number(formData.sort_order) || 0,
        };
        if (editingId) {
          await supabase.from('languages').update(data).eq('id', editingId);
        } else {
          await supabase.from('languages').insert(data);
        }
      } else if (activeTab === 'interests') {
        const data = {
          name: formData.name as string,
          sort_order: Number(formData.sort_order) || 0,
        };
        if (editingId) {
          await supabase.from('interests').update(data).eq('id', editingId);
        } else {
          await supabase.from('interests').insert(data);
        }
      } else if (activeTab === 'applications') {
        const data = {
          opportunity_name: formData.opportunity_name as string,
          organization: formData.organization as string,
          opportunity_type: formData.opportunity_type as string || 'Internship',
          description: formData.description as string || null,
          application_url: formData.application_url as string || null,
          deadline: formData.deadline as string || null,
          applied_date: formData.applied_date as string || null,
          status: formData.status as string || 'Pending',
          response_date: formData.response_date as string || null,
          notes: formData.notes as string || null,
        };
        if (editingId) {
          await supabase.from('applications').update(data).eq('id', editingId);
        } else {
          await supabase.from('applications').insert(data);
        }
      }
      
      toast.success(editingId ? 'Updated!' : 'Added!');
      setShowForm(false);
      setEditingId(null);
      setFormData({});
      fetchData();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to save');
    }
  };

  const handleDelete = async (id: string, table: 'projects' | 'graphic_designs' | 'achievements' | 'skills' | 'volunteer_work' | 'work_experience' | 'blog_posts' | 'goals' | 'timeline_events' | 'languages' | 'interests' | 'applications') => {
    if (!confirm('Are you sure?')) return;
    try {
      await supabase.from(table).delete().eq('id', id);
      toast.success('Deleted!');
      fetchData();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleEdit = (item: Project | GraphicDesignItem | Achievement | Skill | VolunteerWork | WorkExperience | BlogPost | Goal | TimelineEvent | Language | Interest | Application) => {
    setEditingId(item.id);
    if ('tech_stack' in item) {
      setFormData({ 
        ...item, 
        tech_stack: item.tech_stack?.join(', ') || '',
        collaborators_json: JSON.stringify(item.collaborators || [], null, 2)
      });
    } else if ('tools_used' in item && item.tools_used) {
      setFormData({ ...item, tools_used: item.tools_used?.join(', ') || '' });
    } else if ('skills' in item && item.skills) {
      setFormData({ ...item, skills: item.skills?.join(', ') || '' });
    } else if ('tags' in item && item.tags) {
      setFormData({ ...item, tags: item.tags?.join(', ') || '' });
    } else {
      setFormData({ ...item });
    }
    setShowForm(true);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const handleReorder = async <T extends { id: string }>(
    items: T[],
    tableName: 'projects' | 'graphic_designs' | 'achievements' | 'skills' | 'volunteer_work' | 'work_experience' | 'blog_posts' | 'languages' | 'interests' | 'timeline_events',
    setItems: React.Dispatch<React.SetStateAction<T[]>>
  ) => {
    setItems(items);
    
    // Update sort_order in database
    try {
      for (let i = 0; i < items.length; i++) {
        await supabase.from(tableName).update({ sort_order: i }).eq('id', items[i].id);
      }
      toast.success('Order updated');
    } catch {
      toast.error('Failed to update order');
      fetchData(); // Revert on error
    }
  };

  if (loading || (user && !adminCheckComplete)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-4">You need admin privileges to access this page.</p>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'projects' as Tab, label: 'Projects', icon: Briefcase },
    { id: 'graphic_design' as Tab, label: 'Graphic Design', icon: Palette },
    { id: 'achievements' as Tab, label: 'Achievements', icon: Trophy },
    { id: 'skills' as Tab, label: 'Skills', icon: Code },
    { id: 'education' as Tab, label: 'Education', icon: GraduationCap },
    { id: 'certificates' as Tab, label: 'Certificates', icon: Award },
    { id: 'volunteer' as Tab, label: 'Volunteer', icon: Heart },
    { id: 'experience' as Tab, label: 'Experience', icon: Building2 },
    { id: 'blog' as Tab, label: 'Blog', icon: FileText },
    { id: 'goals' as Tab, label: 'Goals', icon: Target },
    { id: 'timeline' as Tab, label: 'Journey', icon: Clock },
    { id: 'languages' as Tab, label: 'Languages', icon: Globe },
    { id: 'interests' as Tab, label: 'Interests', icon: Sparkles },
    { id: 'applications' as Tab, label: 'Applications', icon: ClipboardList },
    { id: 'settings' as Tab, label: 'Settings', icon: Settings },
  ];

  const getTabLabel = (): string => {
    const labels: Record<Tab, string> = {
      projects: 'project',
      graphic_design: 'graphic design',
      achievements: 'achievement',
      skills: 'skill',
      volunteer: 'volunteer work',
      experience: 'work experience',
      blog: 'blog post',
      goals: 'goal',
      timeline: 'journey event',
      languages: 'language',
      interests: 'interest',
      applications: 'application',
      education: 'education',
      certificates: 'certificate',
      settings: 'settings',
    };
    return labels[activeTab];
  };

  return (
    <div className="min-h-screen bg-background">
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
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2 flex-wrap">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? 'default' : 'outline'}
              onClick={() => { setActiveTab(tab.id); setShowForm(false); }}
              className={activeTab === tab.id ? 'bg-primary text-primary-foreground' : 'bg-secondary/50'}
            >
              <tab.icon className="h-4 w-4 mr-2" />
              {tab.label}
            </Button>
          ))}
        </div>

        {isAdmin && !showForm && activeTab !== 'settings' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
            <Button className="bg-primary text-primary-foreground" onClick={() => { setShowForm(true); setEditingId(null); setFormData({}); }}>
              <Plus className="h-4 w-4 mr-2" /> Add {getTabLabel()}
            </Button>
          </motion.div>
        )}

        {showForm && isAdmin && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold">{editingId ? 'Edit' : 'Add'} {getTabLabel()}</h2>
              <Button variant="ghost" size="icon" onClick={() => { setShowForm(false); setFormData({}); }}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid gap-4">
              {activeTab === 'projects' && (
                <>
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">Project Images</label>
                    <MediaUpload
                      currentMediaUrls={(formData.image_urls as string[]) || []}
                      onMediaUpdated={(urls) => setFormData({ ...formData, image_urls: urls })}
                      folder="projects"
                      allowVideo={false}
                    />
                  </div>
                  <Input placeholder="Title" value={(formData.title as string) || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                  <Textarea placeholder="Description" value={(formData.description as string) || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                  <Input placeholder="Tech Stack (comma separated)" value={(formData.tech_stack as string) || ''} onChange={(e) => setFormData({ ...formData, tech_stack: e.target.value })} />
                  <Input placeholder="Category (e.g., Hardware, Software, Research)" value={(formData.category as string) || ''} onChange={(e) => setFormData({ ...formData, category: e.target.value })} />
                  <Input placeholder="GitHub URL" value={(formData.github_url as string) || ''} onChange={(e) => setFormData({ ...formData, github_url: e.target.value })} />
                  <Input placeholder="Live Demo URL" value={(formData.live_url as string) || ''} onChange={(e) => setFormData({ ...formData, live_url: e.target.value })} />
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">
                      Collaborators (JSON format: [{"{"}"name": "Name", "role": "Role", "link": "URL"{"}"}])
                    </label>
                    <Textarea 
                      placeholder='[{"name": "John Doe", "role": "Backend Developer", "link": "https://github.com/johndoe"}]'
                      value={(formData.collaborators_json as string) || '[]'} 
                      onChange={(e) => setFormData({ ...formData, collaborators_json: e.target.value })}
                      rows={4}
                    />
                  </div>
                </>
              )}

              {activeTab === 'graphic_design' && (
                <>
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">Design Images</label>
                    <MediaUpload
                      currentMediaUrls={(formData.image_urls as string[]) || []}
                      onMediaUpdated={(urls) => setFormData({ ...formData, image_urls: urls })}
                      folder="graphic-designs"
                      allowVideo={false}
                    />
                  </div>
                  <Input placeholder="Title" value={(formData.title as string) || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                  <Textarea placeholder="Description" value={(formData.description as string) || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">Category</label>
                    <select
                      className="w-full p-2 bg-background border border-border rounded-md text-foreground"
                      value={(formData.category as string) || 'General'}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option value="General">General</option>
                      <option value="Logo Design">Logo Design</option>
                      <option value="Branding">Branding</option>
                      <option value="Illustration">Illustration</option>
                      <option value="Digital Art">Digital Art</option>
                      <option value="Print Design">Print Design</option>
                      <option value="UI/UX Design">UI/UX Design</option>
                      <option value="Social Media">Social Media</option>
                      <option value="Poster">Poster</option>
                      <option value="Flyer">Flyer</option>
                    </select>
                  </div>
                  <Input placeholder="Tools Used (comma separated, e.g., Photoshop, Illustrator, Figma)" value={(formData.tools_used as string) || ''} onChange={(e) => setFormData({ ...formData, tools_used: e.target.value })} />
                  <Input placeholder="Client (optional)" value={(formData.client as string) || ''} onChange={(e) => setFormData({ ...formData, client: e.target.value })} />
                  <Input placeholder="Project URL (optional)" value={(formData.project_url as string) || ''} onChange={(e) => setFormData({ ...formData, project_url: e.target.value })} />
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="featured"
                      checked={(formData.featured as boolean) || false}
                      onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                    />
                    <label htmlFor="featured" className="text-sm text-foreground cursor-pointer">Featured Design</label>
                  </div>
                </>
              )}

              {activeTab === 'achievements' && (
                <>
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">Achievement Images</label>
                    <MediaUpload
                      currentMediaUrls={(formData.image_urls as string[]) || []}
                      onMediaUpdated={(urls) => setFormData({ ...formData, image_urls: urls })}
                      folder="achievements"
                      allowVideo={false}
                    />
                  </div>
                  <Input placeholder="Title" value={(formData.title as string) || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                  <Textarea placeholder="Description" value={(formData.description as string) || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                  <Input placeholder="Date (e.g., 2024)" value={(formData.date as string) || ''} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">Icon</label>
                    <select
                      className="w-full p-2 bg-background border border-border rounded-md text-foreground"
                      value={(formData.icon as string) || 'trophy'}
                      onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    >
                      <option value="trophy">🏆 Trophy</option>
                      <option value="award">🎖️ Award</option>
                      <option value="medal">🥇 Medal</option>
                      <option value="star">⭐ Star</option>
                      <option value="target">🎯 Target</option>
                      <option value="zap">⚡ Zap</option>
                    </select>
                  </div>
                </>
              )}

              {activeTab === 'skills' && (
                <>
                  <Input placeholder="Skill Name" value={(formData.name as string) || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">
                      Skill Level: <span className="text-primary font-semibold">{(formData.level as number) || 80}%</span>
                    </label>
                    <Slider
                      value={[(formData.level as number) || 80]}
                      onValueChange={(value) => setFormData({ ...formData, level: value[0] })}
                      min={0}
                      max={100}
                      step={5}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">Category</label>
                    <select
                      className="w-full p-2 bg-background border border-border rounded-md text-foreground"
                      value={(formData.category as string) || 'Programming & Tech'}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option value="Programming & Tech">Programming & Tech</option>
                      <option value="Hardware & Prototyping">Hardware & Prototyping</option>
                      <option value="Research & Analysis">Research & Analysis</option>
                      <option value="Leadership & Soft Skills">Leadership & Soft Skills</option>
                      <option value="Others">Others</option>
                    </select>
                  </div>
                </>
              )}

              {activeTab === 'volunteer' && (
                <>
                  <Input placeholder="Organization" value={(formData.organization as string) || ''} onChange={(e) => setFormData({ ...formData, organization: e.target.value })} />
                  <Input placeholder="Role" value={(formData.role as string) || ''} onChange={(e) => setFormData({ ...formData, role: e.target.value })} />
                  <Textarea placeholder="Description" value={(formData.description as string) || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                  <div className="grid grid-cols-2 gap-4">
                    <Input placeholder="Start Date" value={(formData.start_date as string) || ''} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} />
                    <Input placeholder="End Date" value={(formData.end_date as string) || ''} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} />
                  </div>
                  <Textarea placeholder="Impact" value={(formData.impact as string) || ''} onChange={(e) => setFormData({ ...formData, impact: e.target.value })} />
                  <div>
                    <label className="block text-sm font-medium mb-2">Photos & Videos</label>
                    <MediaUpload
                      currentMediaUrls={(formData.media_urls as string[]) || []}
                      onMediaUpdated={(urls) => setFormData({ ...formData, media_urls: urls })}
                      folder="volunteer"
                      allowVideo={true}
                    />
                  </div>
                </>
              )}

              {activeTab === 'education' && (
                <>
                  <Input placeholder="School Name" value={(formData.school_name as string) || ''} onChange={(e) => setFormData({ ...formData, school_name: e.target.value })} />
                  <Input placeholder="Degree (e.g., Bachelor's, Master's)" value={(formData.degree as string) || ''} onChange={(e) => setFormData({ ...formData, degree: e.target.value })} />
                  <Input placeholder="Field of Study" value={(formData.field_of_study as string) || ''} onChange={(e) => setFormData({ ...formData, field_of_study: e.target.value })} />
                  <div className="grid grid-cols-2 gap-4">
                    <Input placeholder="Start Date" value={(formData.start_date as string) || ''} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} />
                    <Input placeholder="End Date" value={(formData.end_date as string) || ''} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} />
                  </div>
                  <Textarea placeholder="Description" value={(formData.description as string) || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                  <div>
                    <label className="block text-sm font-medium mb-2">Certificates (Images & Documents)</label>
                    <MediaUpload
                      currentMediaUrls={(formData.certificates as string[]) || []}
                      onMediaUpdated={(urls) => setFormData({ ...formData, certificates: urls })}
                      folder="education/certificates"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Transcripts (PDF, DOC, or Photos)</label>
                    <MediaUpload
                      currentMediaUrls={(formData.transcripts as string[]) || []}
                      onMediaUpdated={(urls) => setFormData({ ...formData, transcripts: urls })}
                      folder="education/transcripts"
                      allowVideo={false}
                      allowDocuments={true}
                    />
                  </div>
                </>
              )}

              {activeTab === 'certificates' && (
                <>
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">Certificate Images</label>
                    <MediaUpload
                      currentMediaUrls={(formData.image_urls as string[]) || []}
                      onMediaUpdated={(urls) => setFormData({ ...formData, image_urls: urls })}
                      folder="certificates"
                      allowVideo={false}
                    />
                  </div>
                  <Input placeholder="Certificate Title" value={(formData.title as string) || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                  <Input placeholder="Issuing Organization" value={(formData.issuing_organization as string) || ''} onChange={(e) => setFormData({ ...formData, issuing_organization: e.target.value })} />
                  <div className="grid grid-cols-2 gap-4">
                    <Input placeholder="Issue Date" value={(formData.issue_date as string) || ''} onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })} />
                    <Input placeholder="Expiry Date (optional)" value={(formData.expiry_date as string) || ''} onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })} />
                  </div>
                  <Input placeholder="Credential ID" value={(formData.credential_id as string) || ''} onChange={(e) => setFormData({ ...formData, credential_id: e.target.value })} />
                  <Input placeholder="Credential URL" value={(formData.credential_url as string) || ''} onChange={(e) => setFormData({ ...formData, credential_url: e.target.value })} />
                </>
              )}

              {activeTab === 'experience' && (
                <>
                  <Input placeholder="Company" value={(formData.company as string) || ''} onChange={(e) => setFormData({ ...formData, company: e.target.value })} />
                  <Input placeholder="Position" value={(formData.position as string) || ''} onChange={(e) => setFormData({ ...formData, position: e.target.value })} />
                  <Textarea placeholder="Description" value={(formData.description as string) || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                  <Input placeholder="Location" value={(formData.location as string) || ''} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
                  <div className="grid grid-cols-2 gap-4">
                    <Input placeholder="Start Date" value={(formData.start_date as string) || ''} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} />
                    <Input placeholder="End Date" value={(formData.end_date as string) || ''} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} />
                  </div>
                  <Input placeholder="Skills (comma separated)" value={(formData.skills as string) || ''} onChange={(e) => setFormData({ ...formData, skills: e.target.value })} />
                </>
              )}

              {activeTab === 'blog' && (
                <>
                  <ImageUpload
                    currentImageUrl={(formData.cover_image_url as string) || undefined}
                    onImageUploaded={(url) => setFormData({ ...formData, cover_image_url: url })}
                    folder="blog"
                  />
                  <Input placeholder="Title" value={(formData.title as string) || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                  <Input placeholder="Excerpt (short summary)" value={(formData.excerpt as string) || ''} onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })} />
                  <Textarea placeholder="Content (full article)" value={(formData.content as string) || ''} onChange={(e) => setFormData({ ...formData, content: e.target.value })} className="min-h-[200px]" />
                  <Input placeholder="Category (Article, Event, Tutorial)" value={(formData.category as string) || ''} onChange={(e) => setFormData({ ...formData, category: e.target.value })} />
                  <Input placeholder="Tags (comma separated)" value={(formData.tags as string) || ''} onChange={(e) => setFormData({ ...formData, tags: e.target.value })} />
                  <div className="flex items-center gap-3">
                    <Switch checked={(formData.published as boolean) || false} onCheckedChange={(checked) => setFormData({ ...formData, published: checked })} />
                    <span className="text-sm text-foreground">Publish this post</span>
                  </div>
                </>
              )}

              {activeTab === 'goals' && (
                <>
                  <Input placeholder="Title" value={(formData.title as string) || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                  <Textarea placeholder="Description" value={(formData.description as string) || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                  <Input placeholder="Category (Personal, Career, Learning, Health)" value={(formData.category as string) || ''} onChange={(e) => setFormData({ ...formData, category: e.target.value })} />
                  <div className="grid grid-cols-2 gap-4">
                    <Input type="number" placeholder="Progress (0-100)" value={(formData.progress as number) || 0} onChange={(e) => setFormData({ ...formData, progress: e.target.value })} min={0} max={100} />
                    <Input type="date" placeholder="Deadline" value={(formData.deadline as string) || ''} onChange={(e) => setFormData({ ...formData, deadline: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <select 
                      value={(formData.priority as string) || 'medium'} 
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                    <div className="flex items-center gap-3">
                      <Switch checked={(formData.completed as boolean) || false} onCheckedChange={(checked) => setFormData({ ...formData, completed: checked })} />
                      <span className="text-sm text-foreground">Completed</span>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'timeline' && (
                <>
                  <Input placeholder="Year (e.g., 2024)" value={(formData.year as string) || ''} onChange={(e) => setFormData({ ...formData, year: e.target.value })} />
                  <Input placeholder="Title" value={(formData.title as string) || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                  <Textarea placeholder="Description" value={(formData.description as string) || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                  <Input type="number" placeholder="Sort Order (lower = earlier)" value={(formData.sort_order as number) || 0} onChange={(e) => setFormData({ ...formData, sort_order: e.target.value })} />
                </>
              )}

              {activeTab === 'languages' && (
                <>
                  <Input placeholder="Language name (e.g., English)" value={(formData.name as string) || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                  <select
                    value={(formData.fluency_level as string) || 'Intermediate'}
                    onChange={(e) => setFormData({ ...formData, fluency_level: e.target.value })}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                  >
                    <option value="Native">Native</option>
                    <option value="Fluent">Fluent</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Basic">Basic</option>
                  </select>
                  <Input type="number" placeholder="Sort Order (lower = first)" value={(formData.sort_order as number) || 0} onChange={(e) => setFormData({ ...formData, sort_order: e.target.value })} />
                </>
              )}

              {activeTab === 'interests' && (
                <>
                  <Input placeholder="Interest name (e.g., AI, Robotics)" value={(formData.name as string) || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                  <Input type="number" placeholder="Sort Order (lower = first)" value={(formData.sort_order as number) || 0} onChange={(e) => setFormData({ ...formData, sort_order: e.target.value })} />
                </>
              )}

              {activeTab === 'applications' && (
                <>
                  <Input placeholder="Opportunity Name" value={(formData.opportunity_name as string) || ''} onChange={(e) => setFormData({ ...formData, opportunity_name: e.target.value })} />
                  <Input placeholder="Organization" value={(formData.organization as string) || ''} onChange={(e) => setFormData({ ...formData, organization: e.target.value })} />
                  <div className="grid grid-cols-2 gap-4">
                    <select
                      value={(formData.opportunity_type as string) || 'Internship'}
                      onChange={(e) => setFormData({ ...formData, opportunity_type: e.target.value })}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                    >
                      <option value="Internship">Internship</option>
                      <option value="Fellowship">Fellowship</option>
                      <option value="Scholarship">Scholarship</option>
                      <option value="Job">Job</option>
                      <option value="Program">Program</option>
                      <option value="Grant">Grant</option>
                      <option value="Competition">Competition</option>
                      <option value="Other">Other</option>
                    </select>
                    <select
                      value={(formData.status as string) || 'Pending'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Submitted">Submitted</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Interview">Interview</option>
                      <option value="Accepted">Accepted</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Withdrawn">Withdrawn</option>
                    </select>
                  </div>
                  <Textarea placeholder="Description" value={(formData.description as string) || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                  <Input placeholder="Application URL" value={(formData.application_url as string) || ''} onChange={(e) => setFormData({ ...formData, application_url: e.target.value })} />
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Deadline</label>
                      <Input type="date" value={(formData.deadline as string) || ''} onChange={(e) => setFormData({ ...formData, deadline: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Applied Date</label>
                      <Input type="date" value={(formData.applied_date as string) || ''} onChange={(e) => setFormData({ ...formData, applied_date: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Response Date</label>
                      <Input type="date" value={(formData.response_date as string) || ''} onChange={(e) => setFormData({ ...formData, response_date: e.target.value })} />
                    </div>
                  </div>
                  <Textarea placeholder="Notes (private)" value={(formData.notes as string) || ''} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
                </>
              )}

              <Button className="bg-primary text-primary-foreground" onClick={handleSave}>
                <Save className="h-4 w-4 mr-2" /> Save
              </Button>
            </div>
          </motion.div>
        )}

        <div className="space-y-4">
          {activeTab === 'projects' && isAdmin && projects.length > 0 && (
            <SortableList
              items={projects}
              onReorder={(items) => handleReorder(items, 'projects', setProjects)}
              renderItem={(item) => (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between flex-1">
                  <div>
                    <h3 className="font-semibold text-foreground">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.category} • {item.tech_stack?.join(', ')}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, 'projects')}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </motion.div>
              )}
            />
          )}
          {activeTab === 'projects' && !isAdmin && projects.map((item) => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.category} • {item.tech_stack?.join(', ')}</p>
              </div>
            </motion.div>
          ))}

          {activeTab === 'graphic_design' && isAdmin && graphicDesigns.length > 0 && (
            <SortableList
              items={graphicDesigns}
              onReorder={(items) => handleReorder(items, 'graphic_designs', setGraphicDesigns)}
              renderItem={(item) => (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between flex-1">
                  <div className="flex items-center gap-4">
                    {item.image_urls && item.image_urls.length > 0 && (
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-secondary shrink-0">
                        <img src={item.image_urls[0]} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-foreground">{item.title}</h3>
                        {item.featured && (
                          <span className="px-2 py-0.5 text-xs rounded-full bg-primary/20 text-primary">Featured</span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{item.category} • {item.tools_used?.join(', ')}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, 'graphic_designs')}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </motion.div>
              )}
            />
          )}
          {activeTab === 'graphic_design' && !isAdmin && graphicDesigns.map((item) => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                {item.image_urls && item.image_urls.length > 0 && (
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-secondary shrink-0">
                    <img src={item.image_urls[0]} alt={item.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div>
                  <h3 className="font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.category} • {item.tools_used?.join(', ')}</p>
                </div>
              </div>
            </motion.div>
          ))}

          {activeTab === 'achievements' && isAdmin && achievements.length > 0 && (
            <SortableList
              items={achievements}
              onReorder={(items) => handleReorder(items, 'achievements', setAchievements)}
              renderItem={(item) => (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between flex-1">
                  <div>
                    <h3 className="font-semibold text-foreground">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.date}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, 'achievements')}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </motion.div>
              )}
            />
          )}
          {activeTab === 'achievements' && !isAdmin && achievements.map((item) => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.date}</p>
              </div>
            </motion.div>
          ))}

          {activeTab === 'skills' && isAdmin && skills.length > 0 && (
            <SortableList
              items={skills}
              onReorder={(items) => handleReorder(items, 'skills', setSkills)}
              renderItem={(item) => (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between flex-1">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-foreground">{item.name}</h3>
                      <span className="text-sm text-muted-foreground">{item.level}%</span>
                    </div>
                    <div className="skill-bar"><div className="skill-bar-fill" style={{ width: `${item.level}%` }} /></div>
                    <p className="text-xs text-muted-foreground mt-1">{item.category}</p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, 'skills')}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </motion.div>
              )}
            />
          )}
          {activeTab === 'skills' && !isAdmin && skills.map((item) => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-foreground">{item.name}</h3>
                  <span className="text-sm text-muted-foreground">{item.level}%</span>
                </div>
                <div className="skill-bar"><div className="skill-bar-fill" style={{ width: `${item.level}%` }} /></div>
                <p className="text-xs text-muted-foreground mt-1">{item.category}</p>
              </div>
            </motion.div>
          ))}

          {activeTab === 'volunteer' && isAdmin && volunteerWork.length > 0 && (
            <SortableList
              items={volunteerWork}
              onReorder={(items) => handleReorder(items, 'volunteer_work', setVolunteerWork)}
              renderItem={(item) => (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between flex-1">
                  <div>
                    <h3 className="font-semibold text-foreground">{item.organization}</h3>
                    <p className="text-sm text-primary">{item.role}</p>
                    <p className="text-sm text-muted-foreground">{item.start_date} - {item.end_date || 'Present'}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, 'volunteer_work')}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </motion.div>
              )}
            />
          )}
          {activeTab === 'volunteer' && !isAdmin && volunteerWork.map((item) => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground">{item.organization}</h3>
                <p className="text-sm text-primary">{item.role}</p>
                <p className="text-sm text-muted-foreground">{item.start_date} - {item.end_date || 'Present'}</p>
              </div>
            </motion.div>
          ))}

          {activeTab === 'experience' && isAdmin && workExperience.length > 0 && (
            <SortableList
              items={workExperience}
              onReorder={(items) => handleReorder(items, 'work_experience', setWorkExperience)}
              renderItem={(item) => (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between flex-1">
                  <div>
                    <h3 className="font-semibold text-foreground">{item.position}</h3>
                    <p className="text-sm text-primary">{item.company}</p>
                    <p className="text-sm text-muted-foreground">{item.location} • {item.start_date} - {item.end_date || 'Present'}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, 'work_experience')}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </motion.div>
              )}
            />
          )}
          {activeTab === 'experience' && !isAdmin && workExperience.map((item) => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground">{item.position}</h3>
                <p className="text-sm text-primary">{item.company}</p>
                <p className="text-sm text-muted-foreground">{item.location} • {item.start_date} - {item.end_date || 'Present'}</p>
              </div>
            </motion.div>
          ))}

          {activeTab === 'blog' && isAdmin && blogPosts.length > 0 && (
            <SortableList
              items={blogPosts}
              onReorder={(items) => handleReorder(items, 'blog_posts', setBlogPosts)}
              renderItem={(item) => (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between flex-1">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground">{item.title}</h3>
                      {item.published ? (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-green-500/20 text-green-400">Published</span>
                      ) : (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-yellow-500/20 text-yellow-400">Draft</span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{item.category} • {item.tags?.join(', ')}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, 'blog_posts')}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </motion.div>
              )}
            />
          )}
          {activeTab === 'blog' && !isAdmin && blogPosts.map((item) => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-foreground">{item.title}</h3>
                  {item.published ? (
                    <span className="px-2 py-0.5 text-xs rounded-full bg-green-500/20 text-green-400">Published</span>
                  ) : (
                    <span className="px-2 py-0.5 text-xs rounded-full bg-yellow-500/20 text-yellow-400">Draft</span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{item.category} • {item.tags?.join(', ')}</p>
              </div>
            </motion.div>
          ))}

          {activeTab === 'goals' && goals.map((item) => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className={`font-semibold ${item.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{item.title}</h3>
                  {item.completed ? (
                    <span className="px-2 py-0.5 text-xs rounded-full bg-green-500/20 text-green-400">Completed</span>
                  ) : (
                    <span className={`px-2 py-0.5 text-xs rounded-full ${
                      item.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                      item.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>{item.priority}</span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{item.category} • {item.progress}% complete</p>
                {item.deadline && <p className="text-xs text-muted-foreground mt-1">Deadline: {new Date(item.deadline).toLocaleDateString()}</p>}
              </div>
              {isAdmin && (
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, 'goals')}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              )}
            </motion.div>
          ))}

          {activeTab === 'timeline' && isAdmin && timelineEvents.length > 0 && (
            <SortableList
              items={timelineEvents}
              onReorder={(items) => handleReorder(items, 'timeline_events', setTimelineEvents)}
              renderItem={(item) => (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between flex-1">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-primary font-display font-semibold">{item.year}</span>
                      <h3 className="font-semibold text-foreground">{item.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, 'timeline_events')}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </motion.div>
              )}
            />
          )}
          {activeTab === 'timeline' && !isAdmin && timelineEvents.map((item) => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-primary font-display font-semibold">{item.year}</span>
                  <h3 className="font-semibold text-foreground">{item.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            </motion.div>
          ))}

          {activeTab === 'languages' && isAdmin && languages.length > 0 && (
            <SortableList
              items={languages}
              onReorder={(items) => handleReorder(items, 'languages', setLanguages)}
              renderItem={(item) => (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between flex-1">
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-primary" />
                    <div>
                      <h3 className="font-semibold text-foreground">{item.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        item.fluency_level === 'Native' ? 'bg-primary/20 text-primary' :
                        item.fluency_level === 'Fluent' ? 'bg-green-500/20 text-green-400' :
                        item.fluency_level === 'Intermediate' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-muted text-muted-foreground'
                      }`}>
                        {item.fluency_level}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, 'languages')}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </motion.div>
              )}
            />
          )}
          {activeTab === 'languages' && !isAdmin && languages.map((item) => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-primary" />
                <div>
                  <h3 className="font-semibold text-foreground">{item.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    item.fluency_level === 'Native' ? 'bg-primary/20 text-primary' :
                    item.fluency_level === 'Fluent' ? 'bg-green-500/20 text-green-400' :
                    item.fluency_level === 'Intermediate' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-muted text-muted-foreground'
                  }`}>
                    {item.fluency_level}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}

          {activeTab === 'interests' && isAdmin && interests.length > 0 && (
            <SortableList
              items={interests}
              onReorder={(items) => handleReorder(items, 'interests', setInterests)}
              renderItem={(item) => (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between flex-1">
                  <div className="flex items-center gap-3">
                    <Sparkles className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold text-foreground">{item.name}</h3>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, 'interests')}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </motion.div>
              )}
            />
          )}
          {activeTab === 'interests' && !isAdmin && interests.map((item) => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-foreground">{item.name}</h3>
              </div>
            </motion.div>
          ))}

          {activeTab === 'applications' && (
            <>
              {/* Statistics Dashboard */}
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="glass-card p-4 text-center">
                    <div className="text-3xl font-bold text-foreground">{applications.length}</div>
                    <div className="text-sm text-muted-foreground">Total Applications</div>
                  </div>
                  <div className="glass-card p-4 text-center">
                    <div className="text-3xl font-bold text-yellow-400">
                      {applications.filter(a => ['Pending', 'Submitted', 'Under Review', 'Interview'].includes(a.status)).length}
                    </div>
                    <div className="text-sm text-muted-foreground">In Progress</div>
                  </div>
                  <div className="glass-card p-4 text-center">
                    <div className="text-3xl font-bold text-green-400">
                      {applications.filter(a => a.status === 'Accepted').length}
                    </div>
                    <div className="text-sm text-muted-foreground">Accepted</div>
                  </div>
                  <div className="glass-card p-4 text-center">
                    <div className="text-3xl font-bold text-primary">
                      {applications.length > 0 
                        ? Math.round((applications.filter(a => a.status === 'Accepted').length / 
                            applications.filter(a => ['Accepted', 'Rejected'].includes(a.status)).length) * 100) || 0
                        : 0}%
                    </div>
                    <div className="text-sm text-muted-foreground">Success Rate</div>
                  </div>
                </div>

                {/* Breakdown by Type */}
                <div className="glass-card p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-foreground">By Opportunity Type</h3>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => {
                          const headers = ['Opportunity Name', 'Organization', 'Type', 'Status', 'Deadline', 'Applied Date', 'Response Date', 'Description', 'Notes'];
                          const rows = applications.map(a => [
                            a.opportunity_name,
                            a.organization,
                            a.opportunity_type,
                            a.status,
                            a.deadline || '',
                            a.applied_date || '',
                            a.response_date || '',
                            (a.description || '').replace(/,/g, ';'),
                            (a.notes || '').replace(/,/g, ';')
                          ]);
                          const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');
                          const blob = new Blob([csv], { type: 'text/csv' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `applications-${new Date().toISOString().split('T')[0]}.csv`;
                          a.click();
                          URL.revokeObjectURL(url);
                          toast.success('CSV exported!');
                        }}
                        disabled={applications.length === 0}
                      >
                        <Download className="h-4 w-4 mr-1" /> CSV
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          const printWindow = window.open('', '_blank');
                          if (!printWindow) return;
                          const accepted = applications.filter(a => a.status === 'Accepted').length;
                          const rejected = applications.filter(a => a.status === 'Rejected').length;
                          const successRate = rejected + accepted > 0 ? Math.round((accepted / (accepted + rejected)) * 100) : 0;
                          printWindow.document.write(`
                            <html><head><title>Applications Report</title>
                            <style>
                              body { font-family: system-ui, sans-serif; padding: 20px; max-width: 900px; margin: 0 auto; }
                              h1 { color: #333; border-bottom: 2px solid #e5e5e5; padding-bottom: 10px; }
                              .stats { display: flex; gap: 20px; margin: 20px 0; }
                              .stat { background: #f5f5f5; padding: 15px 25px; border-radius: 8px; text-align: center; }
                              .stat-value { font-size: 24px; font-weight: bold; color: #333; }
                              .stat-label { font-size: 12px; color: #666; }
                              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                              th, td { border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 13px; }
                              th { background: #f5f5f5; font-weight: 600; }
                              .status { padding: 3px 8px; border-radius: 4px; font-size: 11px; }
                              .accepted { background: #dcfce7; color: #166534; }
                              .rejected { background: #fee2e2; color: #991b1b; }
                              .pending { background: #fef3c7; color: #92400e; }
                              @media print { body { padding: 0; } }
                            </style></head><body>
                            <h1>Applications Report</h1>
                            <p style="color: #666;">Generated on ${new Date().toLocaleDateString()}</p>
                            <div class="stats">
                              <div class="stat"><div class="stat-value">${applications.length}</div><div class="stat-label">Total</div></div>
                              <div class="stat"><div class="stat-value">${accepted}</div><div class="stat-label">Accepted</div></div>
                              <div class="stat"><div class="stat-value">${rejected}</div><div class="stat-label">Rejected</div></div>
                              <div class="stat"><div class="stat-value">${successRate}%</div><div class="stat-label">Success Rate</div></div>
                            </div>
                            <table>
                              <thead><tr><th>Opportunity</th><th>Organization</th><th>Type</th><th>Status</th><th>Deadline</th><th>Applied</th></tr></thead>
                              <tbody>
                                ${applications.map(a => `<tr>
                                  <td>${a.opportunity_name}</td>
                                  <td>${a.organization}</td>
                                  <td>${a.opportunity_type}</td>
                                  <td><span class="status ${a.status === 'Accepted' ? 'accepted' : a.status === 'Rejected' ? 'rejected' : 'pending'}">${a.status}</span></td>
                                  <td>${a.deadline || '-'}</td>
                                  <td>${a.applied_date || '-'}</td>
                                </tr>`).join('')}
                              </tbody>
                            </table>
                            </body></html>
                          `);
                          printWindow.document.close();
                          printWindow.print();
                        }}
                        disabled={applications.length === 0}
                      >
                        <Download className="h-4 w-4 mr-1" /> PDF
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={async () => {
                          const pendingWithDeadlines = applications.filter(a => 
                            a.deadline && !['Accepted', 'Rejected'].includes(a.status)
                          );
                          if (pendingWithDeadlines.length === 0) {
                            toast.info('No pending applications with deadlines to remind about');
                            return;
                          }
                          const email = prompt('Enter email address to send reminders to:');
                          if (!email) return;
                          toast.loading('Sending email reminders...');
                          try {
                            const { data, error } = await supabase.functions.invoke('send-deadline-reminders', {
                              body: { recipient_email: email, days_threshold: 14 }
                            });
                            if (error) throw error;
                            toast.dismiss();
                            if (data.sent) {
                              toast.success(`Reminder sent for ${data.applications_count} applications!`);
                            } else {
                              toast.info(data.message);
                            }
                          } catch (err: unknown) {
                            toast.dismiss();
                            toast.error(err instanceof Error ? err.message : 'Failed to send reminders');
                          }
                        }}
                        disabled={applications.length === 0}
                      >
                        <Mail className="h-4 w-4 mr-1" /> Email Reminders
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(new Set(applications.map(a => a.opportunity_type))).map(type => {
                      const count = applications.filter(a => a.opportunity_type === type).length;
                      const accepted = applications.filter(a => a.opportunity_type === type && a.status === 'Accepted').length;
                      return (
                        <div key={type} className="bg-secondary/50 rounded-lg px-3 py-2 text-sm">
                          <span className="font-medium text-foreground">{type}</span>
                          <span className="text-muted-foreground ml-2">
                            {count} ({accepted} accepted)
                          </span>
                        </div>
                      );
                    })}
                    {applications.length === 0 && (
                      <span className="text-muted-foreground text-sm">No applications yet</span>
                    )}
                  </div>
                </div>

                {/* Filters */}
                <div className="glass-card p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Filter className="h-4 w-4 text-primary" />
                    <h3 className="text-sm font-semibold text-foreground">Filters</h3>
                    {(statusFilter !== 'all' || typeFilter !== 'all' || deadlineFilter !== 'all') && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="ml-auto text-xs"
                        onClick={() => {
                          setStatusFilter('all');
                          setTypeFilter('all');
                          setDeadlineFilter('all');
                        }}
                      >
                        Clear Filters
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Status</label>
                      <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="All Statuses" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Statuses</SelectItem>
                          <SelectItem value="Pending">Pending</SelectItem>
                          <SelectItem value="Submitted">Submitted</SelectItem>
                          <SelectItem value="Under Review">Under Review</SelectItem>
                          <SelectItem value="Interview">Interview</SelectItem>
                          <SelectItem value="Accepted">Accepted</SelectItem>
                          <SelectItem value="Rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Type</label>
                      <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="All Types" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Types</SelectItem>
                          {Array.from(new Set(applications.map(a => a.opportunity_type))).map(type => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Deadline</label>
                      <Select value={deadlineFilter} onValueChange={setDeadlineFilter}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="All Deadlines" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Deadlines</SelectItem>
                          <SelectItem value="overdue">Overdue</SelectItem>
                          <SelectItem value="today">Due Today</SelectItem>
                          <SelectItem value="week">Due This Week</SelectItem>
                          <SelectItem value="month">Due This Month</SelectItem>
                          <SelectItem value="none">No Deadline</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Deadline Reminders */}
              {(() => {
                const getDeadlineStatus = (deadline: string | null) => {
                  if (!deadline) return null;
                  const deadlineDate = new Date(deadline);
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const diffDays = Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                  if (diffDays < 0) return { status: 'overdue', days: Math.abs(diffDays), label: `${Math.abs(diffDays)} day${Math.abs(diffDays) !== 1 ? 's' : ''} overdue` };
                  if (diffDays === 0) return { status: 'today', days: 0, label: 'Due today!' };
                  if (diffDays <= 3) return { status: 'urgent', days: diffDays, label: `${diffDays} day${diffDays !== 1 ? 's' : ''} left` };
                  if (diffDays <= 7) return { status: 'soon', days: diffDays, label: `${diffDays} days left` };
                  return null;
                };
                
                const pendingWithDeadlines = applications.filter(a => 
                  a.deadline && 
                  !['Accepted', 'Rejected'].includes(a.status) &&
                  getDeadlineStatus(a.deadline)
                );
                
                if (pendingWithDeadlines.length === 0) return null;
                
                return (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4 border-l-4 border-orange-500">
                    <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-orange-500" />
                      Deadline Reminders ({pendingWithDeadlines.length})
                    </h3>
                    <div className="space-y-2">
                      {pendingWithDeadlines
                        .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
                        .map(app => {
                          const deadlineInfo = getDeadlineStatus(app.deadline);
                          return (
                            <div key={app.id} className={`flex items-center justify-between p-2 rounded-lg ${
                              deadlineInfo?.status === 'overdue' ? 'bg-red-500/20' :
                              deadlineInfo?.status === 'today' ? 'bg-red-500/15' :
                              deadlineInfo?.status === 'urgent' ? 'bg-orange-500/15' :
                              'bg-yellow-500/10'
                            }`}>
                              <div>
                                <span className="font-medium text-foreground">{app.opportunity_name}</span>
                                <span className="text-muted-foreground ml-2 text-sm">at {app.organization}</span>
                              </div>
                              <span className={`text-xs font-medium px-2 py-1 rounded ${
                                deadlineInfo?.status === 'overdue' ? 'bg-red-500/30 text-red-400' :
                                deadlineInfo?.status === 'today' ? 'bg-red-500/30 text-red-400' :
                                deadlineInfo?.status === 'urgent' ? 'bg-orange-500/30 text-orange-400' :
                                'bg-yellow-500/30 text-yellow-400'
                              }`}>
                                {deadlineInfo?.label}
                              </span>
                            </div>
                          );
                        })}
                    </div>
                  </motion.div>
                );
              })()}

              {/* Applications List */}
              {(() => {
                const getDeadlineDays = (deadline: string | null) => {
                  if (!deadline) return null;
                  const deadlineDate = new Date(deadline);
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  return Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                };

                const filteredApplications = applications.filter(app => {
                  // Status filter
                  if (statusFilter !== 'all' && app.status !== statusFilter) return false;
                  
                  // Type filter
                  if (typeFilter !== 'all' && app.opportunity_type !== typeFilter) return false;
                  
                  // Deadline filter
                  if (deadlineFilter !== 'all') {
                    const days = getDeadlineDays(app.deadline);
                    if (deadlineFilter === 'none' && app.deadline) return false;
                    if (deadlineFilter === 'overdue' && (days === null || days >= 0)) return false;
                    if (deadlineFilter === 'today' && days !== 0) return false;
                    if (deadlineFilter === 'week' && (days === null || days < 0 || days > 7)) return false;
                    if (deadlineFilter === 'month' && (days === null || days < 0 || days > 30)) return false;
                  }
                  
                  return true;
                });

                if (filteredApplications.length === 0) {
                  return (
                    <div className="glass-card p-8 text-center text-muted-foreground">
                      No applications match the selected filters
                    </div>
                  );
                }

                return filteredApplications.map((item) => {
                const getDeadlineStatus = (deadline: string | null) => {
                  if (!deadline) return null;
                  const deadlineDate = new Date(deadline);
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const diffDays = Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                  if (diffDays < 0) return 'overdue';
                  if (diffDays === 0) return 'today';
                  if (diffDays <= 3) return 'urgent';
                  if (diffDays <= 7) return 'soon';
                  return null;
                };
                const deadlineStatus = !['Accepted', 'Rejected'].includes(item.status) ? getDeadlineStatus(item.deadline) : null;
                
                return (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`glass-card p-4 ${
              deadlineStatus === 'overdue' ? 'border-l-4 border-red-500' :
              deadlineStatus === 'today' ? 'border-l-4 border-red-400' :
              deadlineStatus === 'urgent' ? 'border-l-4 border-orange-500' :
              deadlineStatus === 'soon' ? 'border-l-4 border-yellow-500' : ''
            }`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h3 className="font-semibold text-foreground">{item.opportunity_name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      item.status === 'Accepted' ? 'bg-green-500/20 text-green-400' :
                      item.status === 'Rejected' ? 'bg-red-500/20 text-red-400' :
                      item.status === 'Interview' ? 'bg-blue-500/20 text-blue-400' :
                      item.status === 'Submitted' || item.status === 'Under Review' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {item.status}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary">
                      {item.opportunity_type}
                    </span>
                    {deadlineStatus && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        deadlineStatus === 'overdue' ? 'bg-red-500/30 text-red-400' :
                        deadlineStatus === 'today' ? 'bg-red-500/30 text-red-400' :
                        deadlineStatus === 'urgent' ? 'bg-orange-500/30 text-orange-400' :
                        'bg-yellow-500/30 text-yellow-400'
                      }`}>
                        {deadlineStatus === 'overdue' ? '⚠️ Overdue' :
                         deadlineStatus === 'today' ? '🔥 Due Today' :
                         deadlineStatus === 'urgent' ? '⏰ Due Soon' : '📅 Upcoming'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-primary">{item.organization}</p>
                  {item.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{item.description}</p>}
                  <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                    {item.deadline && <span className={deadlineStatus ? 'font-medium' : ''}>Deadline: {item.deadline}</span>}
                    {item.applied_date && <span>Applied: {item.applied_date}</span>}
                    {item.response_date && <span>Response: {item.response_date}</span>}
                  </div>
                </div>
                {isAdmin && (
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, 'applications')}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                )}
              </div>
            </motion.div>
                );
          });
              })()}
            </>
          )}

          {activeTab === 'settings' && isAdmin && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              {/* About Me Section */}
              <div className="glass-card p-6">
              <h2 className="font-display text-lg font-semibold mb-6 gradient-text">About Me</h2>
                <div className="grid gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Profile Photo</label>
                    <ImageUpload
                      currentImageUrl={aboutSettings.profilePhoto || undefined}
                      onImageUploaded={(url) => setAboutSettings({ ...aboutSettings, profilePhoto: url })}
                      folder="profile"
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Full Name</label>
                      <Input 
                        placeholder="Your Name" 
                        value={aboutSettings.name} 
                        onChange={(e) => setAboutSettings({ ...aboutSettings, name: e.target.value })} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Title/Role</label>
                      <Input 
                        placeholder="e.g., Software Engineer, Designer" 
                        value={aboutSettings.title} 
                        onChange={(e) => setAboutSettings({ ...aboutSettings, title: e.target.value })} 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Bio Paragraph 1</label>
                    <Textarea 
                      placeholder="Tell your story..." 
                      value={aboutSettings.bio1} 
                      onChange={(e) => setAboutSettings({ ...aboutSettings, bio1: e.target.value })}
                      className="min-h-[100px]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Bio Paragraph 2</label>
                    <Textarea 
                      placeholder="More about your skills and values..." 
                      value={aboutSettings.bio2} 
                      onChange={(e) => setAboutSettings({ ...aboutSettings, bio2: e.target.value })}
                      className="min-h-[100px]"
                    />
                  </div>
                  <div className="grid md:grid-cols-1 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Location</label>
                      <Input 
                        placeholder="e.g., Global Citizen" 
                        value={aboutSettings.profileLocation} 
                        onChange={(e) => setAboutSettings({ ...aboutSettings, profileLocation: e.target.value })} 
                      />
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    💡 Languages and Interests can now be managed from their dedicated tabs above.
                  </p>
                  <Button 
                    className="bg-primary text-primary-foreground mt-2" 
                    onClick={async () => {
                      try {
                        const { data: existing } = await supabase
                          .from('site_settings')
                          .select('id')
                          .eq('key', 'about_info')
                          .maybeSingle();
                        
                        if (existing) {
                          await supabase
                            .from('site_settings')
                            .update({ value: JSON.parse(JSON.stringify(aboutSettings)) })
                            .eq('key', 'about_info');
                        } else {
                          await supabase
                            .from('site_settings')
                            .insert([{ key: 'about_info', value: JSON.parse(JSON.stringify(aboutSettings)) }]);
                        }
                        toast.success('About Me saved!');
                      } catch (error) {
                        toast.error('Failed to save About Me');
                      }
                    }}
                  >
                    <Save className="h-4 w-4 mr-2" /> Save About Me
                  </Button>
                </div>
              </div>

              {/* Contact Information Section */}
              <div className="glass-card p-6">
                <h2 className="font-display text-lg font-semibold mb-6 gradient-text">Contact Information</h2>
                <div className="grid gap-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Email</label>
                      <Input 
                        placeholder="your@email.com" 
                        value={contactSettings.email} 
                        onChange={(e) => setContactSettings({ ...contactSettings, email: e.target.value })} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Phone</label>
                      <Input 
                        placeholder="+1 234 567 890" 
                        value={contactSettings.phone} 
                        onChange={(e) => setContactSettings({ ...contactSettings, phone: e.target.value })} 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Location</label>
                    <Input 
                      placeholder="City, Country" 
                      value={contactSettings.location} 
                      onChange={(e) => setContactSettings({ ...contactSettings, location: e.target.value })} 
                    />
                  </div>
                  
                  <h3 className="font-semibold mt-4 pt-4 border-t border-border">Social Links</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">GitHub URL</label>
                      <Input 
                        placeholder="https://github.com/username" 
                        value={contactSettings.github} 
                        onChange={(e) => setContactSettings({ ...contactSettings, github: e.target.value })} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">LinkedIn URL</label>
                      <Input 
                        placeholder="https://linkedin.com/in/username" 
                        value={contactSettings.linkedin} 
                        onChange={(e) => setContactSettings({ ...contactSettings, linkedin: e.target.value })} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Instagram URL</label>
                      <Input 
                        placeholder="https://instagram.com/username" 
                        value={contactSettings.instagram} 
                        onChange={(e) => setContactSettings({ ...contactSettings, instagram: e.target.value })} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Facebook URL</label>
                      <Input 
                        placeholder="https://facebook.com/username" 
                        value={contactSettings.facebook} 
                        onChange={(e) => setContactSettings({ ...contactSettings, facebook: e.target.value })} 
                      />
                    </div>
                  </div>
                  
                  <Button 
                    className="bg-primary text-primary-foreground mt-2" 
                    onClick={async () => {
                      try {
                        const { data: existing } = await supabase
                          .from('site_settings')
                          .select('id')
                          .eq('key', 'contact_info')
                          .maybeSingle();
                        
                        if (existing) {
                          await supabase
                            .from('site_settings')
                            .update({ value: JSON.parse(JSON.stringify(contactSettings)) })
                            .eq('key', 'contact_info');
                        } else {
                          await supabase
                            .from('site_settings')
                            .insert([{ key: 'contact_info', value: JSON.parse(JSON.stringify(contactSettings)) }]);
                        }
                        toast.success('Contact info saved!');
                      } catch (error) {
                        toast.error('Failed to save contact info');
                      }
                    }}
                  >
                    <Save className="h-4 w-4 mr-2" /> Save Contact Info
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {((activeTab === 'projects' && projects.length === 0) ||
            (activeTab === 'achievements' && achievements.length === 0) ||
            (activeTab === 'skills' && skills.length === 0) ||
            (activeTab === 'volunteer' && volunteerWork.length === 0) ||
            (activeTab === 'experience' && workExperience.length === 0) ||
            (activeTab === 'blog' && blogPosts.length === 0) ||
            (activeTab === 'goals' && goals.length === 0) ||
            (activeTab === 'timeline' && timelineEvents.length === 0) ||
            (activeTab === 'languages' && languages.length === 0) ||
            (activeTab === 'interests' && interests.length === 0)) && (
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
