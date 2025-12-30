import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Target, Calendar, CheckCircle2, Clock, Flame } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Progress } from "@/components/ui/progress";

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

export const Goals = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    const { data } = await supabase
      .from("goals")
      .select("*")
      .order("deadline", { ascending: true });
    setGoals(data || []);
  };

  const categories = ["all", ...new Set(goals.map((g) => g.category || "Personal"))];
  
  const filteredGoals = filter === "all" 
    ? goals 
    : goals.filter((g) => g.category === filter);

  const activeGoals = filteredGoals.filter((g) => !g.completed);
  const completedGoals = filteredGoals.filter((g) => g.completed);

  const getPriorityColor = (priority: string | null) => {
    switch (priority) {
      case "high": return "text-red-400 bg-red-400/10";
      case "medium": return "text-yellow-400 bg-yellow-400/10";
      case "low": return "text-green-400 bg-green-400/10";
      default: return "text-muted-foreground bg-muted";
    }
  };

  const getDeadlineStatus = (deadline: string | null) => {
    if (!deadline) return null;
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffDays = Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { text: "Overdue", class: "text-red-400" };
    if (diffDays === 0) return { text: "Due today", class: "text-orange-400" };
    if (diffDays <= 7) return { text: `${diffDays} days left`, class: "text-yellow-400" };
    return { text: `${diffDays} days left`, class: "text-muted-foreground" };
  };

  const GoalCard = ({ goal, index }: { goal: Goal; index: number }) => {
    const deadlineStatus = getDeadlineStatus(goal.deadline);
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        viewport={{ once: true }}
        className={`glass-card p-6 ${goal.completed ? "opacity-60" : ""}`}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {goal.completed ? (
              <CheckCircle2 className="h-6 w-6 text-green-400" />
            ) : (
              <Target className="h-6 w-6 text-primary" />
            )}
            <div>
              <h3 className={`font-semibold text-lg ${goal.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                {goal.title}
              </h3>
              <span className="text-sm text-muted-foreground">{goal.category}</span>
            </div>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(goal.priority)}`}>
            {goal.priority}
          </span>
        </div>

        {goal.description && (
          <p className="text-muted-foreground text-sm mb-4">{goal.description}</p>
        )}

        {!goal.completed && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="text-primary font-medium">{goal.progress || 0}%</span>
            </div>
            <Progress value={goal.progress || 0} className="h-2" />
          </div>
        )}

        {goal.deadline && (
          <div className="flex items-center gap-2 mt-4 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              {new Date(goal.deadline).toLocaleDateString("en-US", { 
                month: "short", 
                day: "numeric", 
                year: "numeric" 
              })}
            </span>
            {!goal.completed && deadlineStatus && (
              <>
                <Clock className="h-4 w-4 ml-2" />
                <span className={deadlineStatus.class}>{deadlineStatus.text}</span>
              </>
            )}
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <section id="goals" className="py-24 relative" aria-label="Goals and progress">
      <div className="absolute inset-0 tech-grid opacity-10" aria-hidden="true" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="section-title font-display">
            <span className="gradient-text">Goals & Progress</span>
          </h2>
          <div className="neon-line max-w-xs mx-auto mb-4" />
          <p className="section-subtitle">
            Tracking my personal and professional goals with transparency
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          <div className="glass-card p-4 text-center">
            <div className="text-3xl font-bold text-primary">{goals.length}</div>
            <div className="text-sm text-muted-foreground">Total Goals</div>
          </div>
          <div className="glass-card p-4 text-center">
            <div className="text-3xl font-bold text-green-400">{completedGoals.length}</div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </div>
          <div className="glass-card p-4 text-center">
            <div className="text-3xl font-bold text-yellow-400">{activeGoals.length}</div>
            <div className="text-sm text-muted-foreground">In Progress</div>
          </div>
          <div className="glass-card p-4 text-center flex flex-col items-center justify-center">
            <div className="flex items-center gap-1">
              <Flame className="h-6 w-6 text-orange-400" />
              <span className="text-3xl font-bold text-orange-400">
                {goals.filter(g => g.priority === "high" && !g.completed).length}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">High Priority</div>
          </div>
        </motion.div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                filter === category
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/50 text-muted-foreground hover:bg-secondary"
              }`}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

        {/* Active Goals */}
        {activeGoals.length > 0 && (
          <div className="mb-12">
            <h3 className="font-display text-xl font-semibold mb-6 text-foreground">
              Active Goals
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeGoals.map((goal, index) => (
                <GoalCard key={goal.id} goal={goal} index={index} />
              ))}
            </div>
          </div>
        )}

        {/* Completed Goals */}
        {completedGoals.length > 0 && (
          <div>
            <h3 className="font-display text-xl font-semibold mb-6 text-foreground flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-400" />
              Completed
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {completedGoals.map((goal, index) => (
                <GoalCard key={goal.id} goal={goal} index={index} />
              ))}
            </div>
          </div>
        )}

        {goals.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No goals yet. Check back soon!
          </div>
        )}
      </div>
    </section>
  );
};
