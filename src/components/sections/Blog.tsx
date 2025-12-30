import { motion } from "framer-motion";
import { Calendar, Tag, ArrowRight, BookOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

interface BlogPost {
  id: string;
  title: string;
  slug: string | null;
  excerpt: string | null;
  content: string | null;
  category: string | null;
  tags: string[] | null;
  cover_image_url: string | null;
  published_at: string | null;
  created_at: string | null;
}

export const Blog = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [filter, setFilter] = useState<string>("All");

  useEffect(() => {
    const fetchData = async () => {
      const { data } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("published", true)
        .order("sort_order", { ascending: true });
      setPosts(data || []);
    };
    fetchData();
  }, []);

  if (posts.length === 0) return null;

  const categories = ["All", ...new Set(posts.map((p) => p.category || "Article"))];
  const filteredPosts = filter === "All" ? posts : posts.filter((p) => p.category === filter);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (selectedPost) {
    return (
      <section id="blog" className="py-24 relative" aria-label="Blog article">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-4xl mx-auto"
          >
            <Button
              variant="ghost"
              onClick={() => setSelectedPost(null)}
              className="mb-6"
            >
              ← Back to Blog
            </Button>

            <article className="glass-card p-8">
              {selectedPost.cover_image_url && (
                <img
                  src={selectedPost.cover_image_url}
                  alt={selectedPost.title}
                  className="w-full h-64 object-cover rounded-lg mb-6"
                />
              )}
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {formatDate(selectedPost.published_at || selectedPost.created_at)}
                </span>
                {selectedPost.category && (
                  <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs">
                    {selectedPost.category}
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
                {selectedPost.title}
              </h1>

              {selectedPost.tags && selectedPost.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {selectedPost.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 text-xs rounded bg-secondary text-muted-foreground"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="prose prose-invert max-w-none">
                <div className="text-foreground whitespace-pre-wrap leading-relaxed">
                  {selectedPost.content}
                </div>
              </div>
            </article>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section id="blog" className="py-24 relative" aria-label="Blog and articles">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="section-title font-display">
            <span className="gradient-text">Blog & Articles</span>
          </h2>
          <div className="neon-line max-w-xs mx-auto mb-4" />
          <p className="section-subtitle">
            Thoughts, tutorials, and event recaps
          </p>
        </motion.div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={filter === cat ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(cat)}
              className={filter === cat ? "bg-primary text-primary-foreground" : ""}
            >
              {cat}
            </Button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {filteredPosts.map((post, index) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="glass-card overflow-hidden card-hover cursor-pointer group"
              onClick={() => setSelectedPost(post)}
            >
              {post.cover_image_url ? (
                <div className="h-48 overflow-hidden">
                  <img
                    src={post.cover_image_url}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              ) : (
                <div className="h-48 bg-gradient-to-br from-neon-orange/20 to-neon-red/20 flex items-center justify-center">
                  <BookOpen className="h-12 w-12 text-primary/50" />
                </div>
              )}

              <div className="p-6">
                <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDate(post.published_at || post.created_at)}
                  </span>
                  {post.category && (
                    <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                      {post.category}
                    </span>
                  )}
                </div>

                <h3 className="font-display text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                  {post.title}
                </h3>

                {post.excerpt && (
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                    {post.excerpt}
                  </p>
                )}

                <div className="flex items-center text-primary text-sm font-medium">
                  Read More <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
