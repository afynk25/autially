import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Edit2, Save, X, MessageCircle, Waves, Calendar, Users, Star, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface Channel {
  id: string;
  channel_id: string;
  channel_name: string;
  channel_name_bm: string | null;
  icon: string | null;
  categories: string[];
  min_tier: string;
  is_active: boolean;
  channel_thumbnail_url: string | null;
}

interface AdminChannelManagerProps {
  language: 'en' | 'bm';
  userId: string;
}

const allCategories = ['speech', 'sensory_calm', 'daily_skills', 'social_stories'];

const categoryConfig: Record<string, { label: { en: string; bm: string }; icon: React.ElementType; color: string }> = {
  speech: { 
    label: { en: 'Speech', bm: 'Pertuturan' }, 
    icon: MessageCircle, 
    color: 'bg-pastel-mint' 
  },
  sensory_calm: { 
    label: { en: 'Sensory Calm', bm: 'Deria Tenang' }, 
    icon: Waves, 
    color: 'bg-pastel-lavender' 
  },
  daily_skills: { 
    label: { en: 'Daily Skills', bm: 'Kemahiran Harian' }, 
    icon: Calendar, 
    color: 'bg-pastel-sky' 
  },
  social_stories: { 
    label: { en: 'Social Stories', bm: 'Cerita Sosial' }, 
    icon: Users, 
    color: 'bg-pastel-peach' 
  },
};

const iconOptions = [
  { value: 'speech', icon: MessageCircle, label: 'Speech' },
  { value: 'sensory', icon: Waves, label: 'Sensory' },
  { value: 'daily', icon: Calendar, label: 'Daily' },
  { value: 'social', icon: Users, label: 'Social' },
  { value: 'star', icon: Star, label: 'Star' },
  { value: 'school', icon: GraduationCap, label: 'School' },
];

const AdminChannelManager: React.FC<AdminChannelManagerProps> = ({ language, userId }) => {
  const { toast } = useToast();
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingChannel, setEditingChannel] = useState<Channel | null>(null);

  // Form state
  const [formChannelId, setFormChannelId] = useState('');
  const [formName, setFormName] = useState('');
  const [formNameBm, setFormNameBm] = useState('');
  const [formIcon, setFormIcon] = useState('speech');
  const [formCategories, setFormCategories] = useState<string[]>([]);
  const [formMinTier, setFormMinTier] = useState('expert');
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Fetch all channels
  const fetchChannels = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('whitelisted_channels')
        .select('*')
        .order('channel_name');

      if (error) throw error;
      
      const typedChannels = (data || []).map(channel => ({
        ...channel,
        categories: (channel.categories as unknown as string[]) || [],
        min_tier: channel.min_tier || 'expert',
      }));
      
      setChannels(typedChannels);
    } catch (err) {
      console.error('Error fetching channels:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChannels();
  }, [fetchChannels]);

  const resetForm = () => {
    setFormChannelId('');
    setFormName('');
    setFormNameBm('');
    setFormIcon('speech');
    setFormCategories([]);
    setFormMinTier('expert');
    setEditingChannel(null);
  };

  const openEditDialog = (channel: Channel) => {
    setEditingChannel(channel);
    setFormChannelId(channel.channel_id);
    setFormName(channel.channel_name);
    setFormNameBm(channel.channel_name_bm || '');
    setFormIcon(channel.icon || 'speech');
    setFormCategories(channel.categories);
    setFormMinTier(channel.min_tier);
    setDialogOpen(true);
  };

  const handleSaveChannel = async () => {
    if (!formChannelId || !formName || formCategories.length === 0) {
      toast({
        title: language === 'bm' ? 'Sila lengkapkan maklumat' : 'Please complete the form',
        variant: 'destructive',
      });
      return;
    }

    setFormSubmitting(true);
    try {
      if (editingChannel) {
        // Update existing channel
        const { error } = await supabase
          .from('whitelisted_channels')
          .update({
            channel_id: formChannelId,
            channel_name: formName,
            channel_name_bm: formNameBm || null,
            icon: formIcon,
            categories: formCategories,
            min_tier: formMinTier,
          })
          .eq('id', editingChannel.id);

        if (error) throw error;
        toast({ title: language === 'bm' ? 'Saluran dikemas kini!' : 'Channel updated!' });
      } else {
        // Create new channel
        const { error } = await supabase
          .from('whitelisted_channels')
          .insert([{
            channel_id: formChannelId,
            channel_name: formName,
            channel_name_bm: formNameBm || null,
            icon: formIcon,
            categories: formCategories,
            min_tier: formMinTier,
            added_by: userId,
          }]);

        if (error) throw error;
        toast({ title: language === 'bm' ? 'Saluran ditambah!' : 'Channel added!' });
      }

      resetForm();
      setDialogOpen(false);
      fetchChannels();
    } catch (err) {
      console.error('Error saving channel:', err);
      toast({
        title: language === 'bm' ? 'Gagal menyimpan' : 'Failed to save',
        variant: 'destructive',
      });
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleToggleActive = async (channelId: string, currentActive: boolean) => {
    try {
      const { error } = await supabase
        .from('whitelisted_channels')
        .update({ is_active: !currentActive })
        .eq('id', channelId);

      if (error) throw error;
      fetchChannels();
    } catch (err) {
      console.error('Error toggling channel:', err);
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteChannel = async (channelId: string) => {
    if (!confirm(language === 'bm' ? 'Padam saluran ini? Semua video dalam saluran akan terjejas.' : 'Delete this channel? All videos in this channel will be affected.')) return;

    try {
      const { error } = await supabase
        .from('whitelisted_channels')
        .delete()
        .eq('id', channelId);

      if (error) throw error;
      
      toast({ title: language === 'bm' ? 'Saluran dipadam' : 'Channel deleted' });
      fetchChannels();
    } catch (err) {
      console.error('Error deleting channel:', err);
      toast({
        title: language === 'bm' ? 'Gagal memadam' : 'Failed to delete',
        variant: 'destructive',
      });
    }
  };

  const toggleCategory = (category: string) => {
    setFormCategories(prev => 
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const getIconComponent = (iconName: string | null) => {
    const found = iconOptions.find(o => o.value === iconName);
    return found ? found.icon : MessageCircle;
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <Card key={i} className="h-20 animate-pulse bg-muted rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with add button */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground">
          {language === 'bm' ? 'Saluran' : 'Channels'}
        </h2>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button variant="mimi" size="sm" className="rounded-xl">
              <Plus className="w-4 h-4 mr-1" />
              {language === 'bm' ? 'Tambah Saluran' : 'Add Channel'}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingChannel 
                  ? (language === 'bm' ? 'Edit Saluran' : 'Edit Channel')
                  : (language === 'bm' ? 'Tambah Saluran Baru' : 'Add New Channel')}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Channel ID (lowercase, no spaces)</Label>
                <Input
                  value={formChannelId}
                  onChange={(e) => setFormChannelId(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
                  placeholder="e.g. speech_therapy"
                />
              </div>

              <div className="space-y-2">
                <Label>{language === 'bm' ? 'Nama (English)' : 'Name (English)'}</Label>
                <Input
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Speech & Language"
                />
              </div>

              <div className="space-y-2">
                <Label>{language === 'bm' ? 'Nama (BM)' : 'Name (Malay)'}</Label>
                <Input
                  value={formNameBm}
                  onChange={(e) => setFormNameBm(e.target.value)}
                  placeholder="Pertuturan & Bahasa"
                />
              </div>

              <div className="space-y-2">
                <Label>{language === 'bm' ? 'Ikon' : 'Icon'}</Label>
                <div className="flex flex-wrap gap-2">
                  {iconOptions.map(option => {
                    const Icon = option.icon;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setFormIcon(option.value)}
                        className={cn(
                          "p-3 rounded-xl transition-all",
                          formIcon === option.value
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        )}
                      >
                        <Icon className="w-5 h-5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <Label>{language === 'bm' ? 'Kategori' : 'Categories'}</Label>
                <div className="flex flex-wrap gap-2">
                  {allCategories.map(cat => {
                    const config = categoryConfig[cat];
                    const Icon = config.icon;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        className={cn(
                          "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all",
                          formCategories.includes(cat)
                            ? `${config.color} text-foreground`
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {config.label[language]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <Label>{language === 'bm' ? 'Tier Minimum' : 'Minimum Tier'}</Label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFormMinTier('expert')}
                    className={cn(
                      "flex-1 px-4 py-2 rounded-xl text-sm font-medium transition-all",
                      formMinTier === 'expert'
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    Expert
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormMinTier('expert_plus')}
                    className={cn(
                      "flex-1 px-4 py-2 rounded-xl text-sm font-medium transition-all",
                      formMinTier === 'expert_plus'
                        ? "bg-gradient-to-r from-amber-400 to-orange-400 text-white"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    Expert Plus
                  </button>
                </div>
              </div>

              <Button
                className="w-full rounded-xl"
                variant="mimi"
                onClick={handleSaveChannel}
                disabled={formSubmitting}
              >
                {formSubmitting 
                  ? (language === 'bm' ? 'Menyimpan...' : 'Saving...')
                  : editingChannel
                    ? (language === 'bm' ? 'Kemas Kini' : 'Update')
                    : (language === 'bm' ? 'Tambah Saluran' : 'Add Channel')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Channel list */}
      {channels.length === 0 ? (
        <Card variant="calm" className="p-8 text-center rounded-2xl">
          <p className="text-muted-foreground">
            {language === 'bm' ? 'Tiada saluran lagi.' : 'No channels yet.'}
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {channels.map(channel => {
            const IconComp = getIconComponent(channel.icon);
            return (
              <Card 
                key={channel.id} 
                className={cn(
                  "p-4 rounded-2xl",
                  !channel.is_active && "opacity-50"
                )}
              >
                <div className="flex items-center gap-3">
                  {/* Channel icon */}
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pastel-mint to-pastel-sky flex items-center justify-center">
                    <IconComp className="w-6 h-6 text-primary" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-foreground truncate">
                      {channel.channel_name}
                    </h3>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {channel.categories.slice(0, 2).map(cat => {
                        const config = categoryConfig[cat];
                        if (!config) return null;
                        return (
                          <Badge 
                            key={cat} 
                            variant="secondary" 
                            className={cn("text-xs", config.color)}
                          >
                            {config.label[language]}
                          </Badge>
                        );
                      })}
                      {channel.min_tier === 'expert_plus' && (
                        <Badge className="text-xs bg-gradient-to-r from-amber-400 to-orange-400 text-white border-0">
                          Plus
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditDialog(channel)}
                      className="rounded-lg"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Switch
                      checked={channel.is_active}
                      onCheckedChange={() => handleToggleActive(channel.id, channel.is_active)}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteChannel(channel.id)}
                      className="text-destructive hover:text-destructive rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Stats */}
      <Card variant="calm" className="p-4 rounded-2xl border-0">
        <p className="text-sm text-muted-foreground text-center">
          {language === 'bm' 
            ? `Jumlah: ${channels.length} saluran (${channels.filter(c => c.is_active).length} aktif)`
            : `Total: ${channels.length} channels (${channels.filter(c => c.is_active).length} active)`}
        </p>
      </Card>
    </div>
  );
};

export default AdminChannelManager;
