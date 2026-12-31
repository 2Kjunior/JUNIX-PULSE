/** Fiches 069 et 078 — « Dans 1 h » : un seul report par appui, aucun pour une chose retirée ou faite. */

import { ReminderRepository } from '../repositories/reminder-repository';
import { EtapeRepository } from '../repositories/etape-repository';
import { EventRepository } from '../repositories/event-repository';
import { TaskRepository } from '../repositories/task-repository';
import { SettingsRepository } from '../repositories/settings-repository';
import { postponeStep, syncItemNotifications } from '../services/item-notification-service';
import { NotificationService } from '../services/notification-service';

jest.mock('../services/notification-service', () => ({
  NotificationService: { getAllScheduled: jest.fn(), scheduleItem: jest.fn(), cancelReminder: jest.fn(), checkPermissions: jest.fn() },
}));
jest.mock('../repositories/etape-repository', () => ({ EtapeRepository: { listerAvecHeure: jest.fn() } }));
jest.mock('../repositories/reminder-repository', () => ({ ReminderRepository: { findAll: jest.fn() } }));
jest.mock('../repositories/event-repository', () => ({ EventRepository: { findAll: jest.fn() } }));
jest.mock('../repositories/task-repository', () => ({ TaskRepository: { findAllActive: jest.fn() } }));
jest.mock('../services/alarm-bridge', () => ({ handOverAlarms: jest.fn(), nativeAlarmsOn: () => false, phoneSoundOf: jest.fn(), syncPhoneChannels: jest.fn() }));
jest.mock('../repositories/settings-repository', () => ({ SettingsRepository: { get: jest.fn() } }));

describe('reporter une étape', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (EtapeRepository.listerAvecHeure as jest.Mock).mockResolvedValue([{ id: 's1', titre: 'Partir', sorte: 'reminder', idParent: 'r1' }]);
    (ReminderRepository.findAll as jest.Mock).mockResolvedValue([{ id: 'r1', title: 'Sortie', status: 'PENDING', scheduledAt: '2026-01-01T10:00:00.000Z' }]);
    (EventRepository.findAll as jest.Mock).mockResolvedValue([]);
    (TaskRepository.findAllActive as jest.Mock).mockResolvedValue([]);
    (SettingsRepository.get as jest.Mock).mockResolvedValue({ notificationSoundEnabled: true });
  });

  it('programme la notification reportée', async () => {
    (NotificationService.getAllScheduled as jest.Mock).mockResolvedValue([]);
    await postponeStep('s1', 60);
    expect(NotificationService.scheduleItem).toHaveBeenCalledWith(expect.objectContaining({ identifier: 'step-later-s1', stepId: 's1' }));
  });

  it('ne la repousse pas quand elle attend déjà', async () => {
    (NotificationService.getAllScheduled as jest.Mock).mockResolvedValue([{ identifier: 'step-later-s1' }]);
    await postponeStep('s1', 60);
    expect(NotificationService.scheduleItem).not.toHaveBeenCalled();
  });

  it('ne reporte rien quand la chose a été retirée', async () => {
    (NotificationService.getAllScheduled as jest.Mock).mockResolvedValue([]);
    (ReminderRepository.findAll as jest.Mock).mockResolvedValue([]);
    await postponeStep('s1', 60);
    expect(NotificationService.scheduleItem).not.toHaveBeenCalled();
  });

  it('annule la sonnerie reportée d\'une chose retirée, et garde celle d\'une chose présente', async () => {
    (SettingsRepository.get as jest.Mock).mockResolvedValue({ notificationsEnabled: true, notificationSoundEnabled: true, soundPrefs: {}, alertLevels: {} });
    (NotificationService.getAllScheduled as jest.Mock).mockResolvedValue([{ identifier: 'step-later-s1', content: {} }]);
    await syncItemNotifications();
    expect(NotificationService.cancelReminder).not.toHaveBeenCalled();
    (ReminderRepository.findAll as jest.Mock).mockResolvedValue([]);
    await syncItemNotifications();
    expect(NotificationService.cancelReminder).toHaveBeenCalledWith('step-later-s1');
  });
});
