import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Bell, Calendar, Repeat, Loader2, Lock, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ReminderCard } from '@/components/reminders/ReminderCard';
import { CreateReminderDialog } from '@/components/reminders/CreateReminderDialog';
import { useReminders } from '@/hooks/useReminders';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useLanguage } from '@/contexts/LanguageContext';
import { isUnlimitedPlan, isFeatureAllowed } from '@/lib/subscription';
import { cn } from '@/lib/utils';

const Reminders: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { profile } = useFirestoreProfile();
  const {
    reminders,
    loading,
    createReminder,
    toggleReminderEnabled,
    deleteReminder,
    canCreateReminder,
    getRemainingSlots,
    FREE_REMINDER_LIMIT,
  } = useReminders();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedReminderId, setSelectedReminderId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'routines' | 'appointments'>('all');

  const isExpert = isUnlimitedPlan(profile.subscription);
  const isExpertPlus = isFeatureAllowed(profile.subscription, 'situationAnalysis');
  const canCreate = canCreateReminder(profile.subscription);
  const remainingSlots = getRemainingSlots(profile.subscription);

  // Filter reminders by type
  const filteredReminders = reminders.filter(r => {
    if (activeTab === 'all') return true;
    if (activeTab === 'routines') return r.event_type === 'routine';
    return r.event_type === 'appointment';
  });

  const routineCount = reminders.filter(r => r.event_type === 'routine').length;
  const appointmentCount = reminders.filter(r => r.event_type === 'appointment').length;

  const handleDelete = (id: string) => {
    setSelectedReminderId(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (selectedReminderId) {
      await deleteReminder(selectedReminderId);
    }
    setDeleteDialogOpen(false);
    setSelectedReminderId(null);
  };

  return (
    <div className="min-h-screen pb-24 px-4 pt-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(-1)}
          className="flex-shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-foreground">
            {language === 'bm' ? 'Peringatan' : 'Reminders'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === 'bm' ? 'Rutin & Temujanji' : 'Routines & Appointments'}
          </p>
        </div>
        <Bell className="w-6 h-6 text-primary" />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <Card className="text-center">
          <CardContent className="p-3">
            <p className="text-2xl font-bold text-foreground">{reminders.length}</p>
            <p className="text-[10px] text-muted-foreground">
              {language === 'bm' ? 'Jumlah' : 'Total'}
            </p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-3">
            <p className="text-2xl font-bold text-primary">{routineCount}</p>
            <p className="text-[10px] text-muted-foreground">
              {language === 'bm' ? 'Rutin' : 'Routines'}
            </p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-3">
            <p className="text-2xl font-bold text-amber-600">{appointmentCount}</p>
            <p className="text-[10px] text-muted-foreground">
              {language === 'bm' ? 'Temujanji' : 'Appointments'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Free Plan Limit Notice */}
      {!isExpert && remainingSlots !== null && (
        <Card className="mb-4 border-primary/30 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {language === 'bm' 
                      ? `${remainingSlots} peringatan lagi tersedia` 
                      : `${remainingSlots} reminders remaining`
                    }
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {language === 'bm' 
                      ? `Pelan percuma: maksimum ${FREE_REMINDER_LIMIT}` 
                      : `Free plan: max ${FREE_REMINDER_LIMIT}`
                    }
                  </p>
                </div>
              </div>
              <Button size="sm" variant="mimi" onClick={() => navigate('/subscription')}>
                {language === 'bm' ? 'Naik taraf' : 'Upgrade'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Setup Hint for Expert Plus */}
      {isExpertPlus && (
        <Card className="mb-4 border-amber-500/30 bg-amber-500/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  {language === 'bm' ? 'Tip: Minta Mimi bantu!' : 'Tip: Ask Mimi to help!'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {language === 'bm' 
                    ? 'Cakap dengan Mimi untuk buat peringatan dengan mudah' 
                    : 'Chat with Mimi to create reminders easily'
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filter Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
        <TabsList className="grid w-full grid-cols-3 mb-4">
          <TabsTrigger value="all">
            {language === 'bm' ? 'Semua' : 'All'}
          </TabsTrigger>
          <TabsTrigger value="routines" className="flex items-center gap-1">
            <Repeat className="w-3.5 h-3.5" />
            {language === 'bm' ? 'Rutin' : 'Routines'}
          </TabsTrigger>
          <TabsTrigger value="appointments" className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {language === 'bm' ? 'Temujanji' : 'Appointments'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-0">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : filteredReminders.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Bell className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground mb-4">
                  {language === 'bm' 
                    ? 'Tiada peringatan lagi' 
                    : 'No reminders yet'
                  }
                </p>
                <Button
                  variant="mimi"
                  onClick={() => setCreateDialogOpen(true)}
                  disabled={!canCreate}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {language === 'bm' ? 'Tambah Peringatan' : 'Add Reminder'}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredReminders.map((reminder) => (
                <ReminderCard
                  key={reminder.id}
                  reminder={reminder}
                  onToggle={toggleReminderEnabled}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* FAB */}
      <div className="fixed bottom-24 right-4">
        <Button
          variant="mimi"
          size="lg"
          className="rounded-full w-14 h-14 shadow-elevated"
          onClick={() => setCreateDialogOpen(true)}
          disabled={!canCreate}
        >
          <Plus className="w-6 h-6" />
        </Button>
      </div>

      {/* Create Dialog */}
      <CreateReminderDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSubmit={async (input) => {
          const newId = await createReminder(input);
          if (newId) {
            // Navigate to schedule with highlight
            navigate('/schedule', { state: { highlightId: newId } });
          }
          return newId;
        }}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {language === 'bm' ? 'Padam peringatan?' : 'Delete reminder?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {language === 'bm' 
                ? 'Tindakan ini tidak boleh dibatalkan.' 
                : 'This action cannot be undone.'
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {language === 'bm' ? 'Batal' : 'Cancel'}
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>
              {language === 'bm' ? 'Padam' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Reminders;
